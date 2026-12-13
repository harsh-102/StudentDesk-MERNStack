import Ticket from '../models/Ticket.js';
import Category from '../models/Category.js';
import Comment from '../models/Comment.js';
import TicketActivity from '../models/TicketActivity.js';
import User from '../models/User.js';
import { generateTicketNumber } from '../utils/ticketNumber.js';
import { logTicketActivity } from '../utils/activityLogger.js';

const PRIORITY_SLA_MULTIPLIER = {
  Critical: 0.25,
  High: 0.5,
  Medium: 1,
  Low: 2,
};

const computeDueDate = (slaHours = 24, priority = 'Medium', baseDate = new Date()) => {
  const multiplier = PRIORITY_SLA_MULTIPLIER[priority] ?? 1;
  const hours = Math.max(2, Math.round(slaHours * multiplier));
  return new Date(baseDate.getTime() + hours * 60 * 60 * 1000);
};

const getEntityId = (val) => (val && val._id ? val._id.toString() : val?.toString());

const canAccessTicket = (ticket, user) => {
  if (user.role === 'admin') return true;
  if (user.role === 'user') return getEntityId(ticket.reporter) === user._id.toString();
  if (user.role === 'agent') {
    return Boolean(ticket.assignedAgent) && getEntityId(ticket.assignedAgent) === user._id.toString();
  }
  return false;
};

const populateTicketQuery = (query) =>
  query
    .populate('reporter', 'name email role studentId department avatarColor')
    .populate('assignedAgent', 'name email role specialization department avatarColor')
    .populate('assignedBy', 'name email role');

export const createTicket = async (req, res, next) => {
  try {
    const { title, description, category, priority, location, deviceInfo } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required' });
    }

    const catDoc = await Category.findOne({
      $or: [{ name: category }, { slug: category.toLowerCase() }],
    });

    const chosenPriority = priority || catDoc?.defaultPriority || 'Medium';
    const slaHours = catDoc?.slaHours || 24;
    const dueAt = computeDueDate(slaHours, chosenPriority);
    const ticketNumber = await generateTicketNumber();

    const attachments = (req.files || []).map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
      uploadedBy: req.user._id,
    }));

    const ticket = await Ticket.create({
      ticketNumber,
      title: title.trim(),
      description: description.trim(),
      category: catDoc ? catDoc.name : category.trim(),
      categoryId: catDoc?._id || null,
      priority: chosenPriority,
      status: 'Open',
      location: location?.trim() || '',
      deviceInfo: deviceInfo?.trim() || '',
      reporter: req.user._id,
      attachments,
      dueAt,
    });

    await logTicketActivity({
      ticketId: ticket._id,
      actor: req.user,
      actionType: 'CREATED',
      description: `Ticket created by ${req.user.name}.`,
      metadata: {
        ticketNumber: ticket.ticketNumber,
        priority: ticket.priority,
        category: ticket.category,
      },
    });

    const populated = await populateTicketQuery(Ticket.findById(ticket._id));
    res.status(201).json({ ticket: populated });
  } catch (error) {
    next(error);
  }
};

export const getTickets = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      category,
      assignedAgent,
      unassigned,
      overdue,
      search,
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {};

    if (req.user.role === 'user') {
      filter.reporter = req.user._id;
    } else if (req.user.role === 'agent') {
      filter.assignedAgent = req.user._id;
    } else if (req.user.role === 'admin') {
      if (assignedAgent) filter.assignedAgent = assignedAgent;
      if (unassigned === 'true') filter.assignedAgent = null;
    }

    if (status && status !== 'All') {
      if (status === 'Active') {
        filter.status = { $in: ['Open', 'Assigned', 'In Progress', 'Awaiting Info', 'Reopened'] };
      } else {
        filter.status = status;
      }
    }
    if (priority && priority !== 'All') filter.priority = priority;
    if (category && category !== 'All') filter.category = category;

    if (overdue === 'true') {
      filter.dueAt = { $lt: new Date() };
      filter.status = { $nin: ['Resolved', 'Closed'] };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { ticketNumber: regex },
        { title: regex },
        { description: regex },
        { category: regex },
        { location: regex },
      ];
    }

    const numericLimit = Math.min(Number(limit) || 50, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * numericLimit;

    const [tickets, total] = await Promise.all([
      populateTicketQuery(
        Ticket.find(filter).sort({ createdAt: -1 }).skip(skip).limit(numericLimit)
      ),
      Ticket.countDocuments(filter),
    ]);

    res.json({ tickets, total });
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const ticket = await populateTicketQuery(Ticket.findById(req.params.id));
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({ message: 'You do not have permission to view this ticket' });
    }

    const commentFilter = { ticketId: ticket._id };
    if (req.user.role === 'user') {
      commentFilter.commentType = { $ne: 'internal_note' };
    }

    const [comments, activities] = await Promise.all([
      Comment.find(commentFilter)
        .populate('author', 'name email role specialization avatarColor')
        .sort({ createdAt: 1 }),
      TicketActivity.find({ ticketId: ticket._id }).sort({ createdAt: 1 }),
    ]);

    res.json({ ticket, comments, activities });
  } catch (error) {
    next(error);
  }
};

export const assignTicket = async (req, res, next) => {
  try {
    const { agentId, status } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent' || !agent.isActive) {
      return res.status(400).json({ message: 'Selected user is not an active support agent' });
    }

    const previousAgentId = ticket.assignedAgent?.toString();
    const isReassignment = Boolean(previousAgentId && previousAgentId !== agent._id.toString());

    ticket.assignedAgent = agent._id;
    ticket.assignedBy = req.user._id;
    ticket.assignedAt = new Date();

    const previousStatus = ticket.status;
    if (status && ['Assigned', 'In Progress'].includes(status)) {
      ticket.status = status;
    } else if (['Open', 'Reopened'].includes(ticket.status)) {
      ticket.status = 'Assigned';
    }

    await ticket.save();

    await logTicketActivity({
      ticketId: ticket._id,
      actor: req.user,
      actionType: isReassignment ? 'REASSIGNED' : 'ASSIGNED',
      description: `${isReassignment ? 'Reassigned' : 'Assigned'} to ${agent.name}${
        agent.specialization ? ` (${agent.specialization})` : ''
      } by ${req.user.name}.`,
      metadata: {
        assignedToId: agent._id,
        assignedToName: agent.name,
        specialization: agent.specialization,
      },
    });

    if (ticket.status !== previousStatus) {
      await logTicketActivity({
        ticketId: ticket._id,
        actor: req.user,
        actionType: 'STATUS_CHANGED',
        description: `Status changed to ${ticket.status}.`,
        metadata: { fromStatus: previousStatus, toStatus: ticket.status },
      });
    }

    const populated = await populateTicketQuery(Ticket.findById(ticket._id));
    res.json({ ticket: populated });
  } catch (error) {
    next(error);
  }
};

export const updateTicketStatus = async (req, res, next) => {
  try {
    const { status, resolutionSummary, note } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({ message: 'You do not have permission to update this ticket' });
    }

    const validStatuses = ['Open', 'Assigned', 'In Progress', 'Awaiting Info', 'Resolved', 'Closed', 'Reopened'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    // Role-based transition enforcement
    if (req.user.role === 'user') {
      if (status === 'Reopened') {
        if (!['Resolved', 'Closed'].includes(ticket.status)) {
          return res.status(400).json({ message: 'Only resolved or closed tickets can be reopened' });
        }
      } else if (status === 'Closed') {
        if (ticket.status !== 'Resolved') {
          return res.status(400).json({ message: 'Only resolved tickets can be closed by the reporter' });
        }
      } else {
        return res.status(403).json({ message: 'Users can only reopen or close a resolved ticket' });
      }
    }

    if (req.user.role === 'agent') {
      if (!['In Progress', 'Awaiting Info', 'Resolved'].includes(status)) {
        return res.status(403).json({
          message: 'Support agents can update status to In Progress, Awaiting Info, or Resolved',
        });
      }
    }

    const previousStatus = ticket.status;
    if (previousStatus === status) {
      return res.status(400).json({ message: `Ticket is already in ${status} status` });
    }

    ticket.status = status;

    if (status === 'Resolved') {
      ticket.resolvedAt = new Date();
      if (resolutionSummary) ticket.resolutionSummary = resolutionSummary.trim();
    } else if (status === 'Closed') {
      ticket.closedAt = new Date();
    } else if (status === 'Reopened') {
      ticket.reopenedCount = (ticket.reopenedCount || 0) + 1;
      ticket.resolvedAt = null;
      ticket.closedAt = null;
    }

    await ticket.save();

    if (note && note.trim()) {
      await Comment.create({
        ticketId: ticket._id,
        author: req.user._id,
        authorRole: req.user.role,
        message: note.trim(),
        commentType: status === 'Resolved' ? 'resolution' : 'public',
      });
    }

    const actionTypeMap = {
      Resolved: 'RESOLVED',
      Reopened: 'REOPENED',
      Closed: 'CLOSED',
    };

    const actionType = actionTypeMap[status] || 'STATUS_CHANGED';
    const description =
      status === 'Reopened'
        ? `Ticket reopened by ${req.user.name}.`
        : status === 'Closed'
        ? `Ticket closed and confirmed resolved by ${req.user.name}.`
        : `Status changed to ${status}.`;

    await logTicketActivity({
      ticketId: ticket._id,
      actor: req.user,
      actionType,
      description,
      metadata: {
        fromStatus: previousStatus,
        toStatus: status,
        resolutionSummary: ticket.resolutionSummary || undefined,
      },
    });

    const populated = await populateTicketQuery(Ticket.findById(ticket._id));
    res.json({ ticket: populated });
  } catch (error) {
    next(error);
  }
};

export const updateTicketPriority = async (req, res, next) => {
  try {
    const { priority } = req.body;
    const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority value' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const previousPriority = ticket.priority;
    if (previousPriority === priority) {
      return res.status(400).json({ message: `Priority is already ${priority}` });
    }

    const catDoc = ticket.categoryId ? await Category.findById(ticket.categoryId) : null;
    const slaHours = catDoc?.slaHours || 24;

    ticket.priority = priority;
    ticket.dueAt = computeDueDate(slaHours, priority, ticket.createdAt || new Date());
    await ticket.save();

    await logTicketActivity({
      ticketId: ticket._id,
      actor: req.user,
      actionType: 'PRIORITY_CHANGED',
      description: `Priority changed from ${previousPriority} to ${priority} by ${req.user.name}.`,
      metadata: { fromPriority: previousPriority, toPriority: priority },
    });

    const populated = await populateTicketQuery(Ticket.findById(ticket._id));
    res.json({ ticket: populated });
  } catch (error) {
    next(error);
  }
};

export const addAttachments = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({ message: 'Permission denied' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const newFiles = req.files.map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
      uploadedBy: req.user._id,
    }));

    ticket.attachments.push(...newFiles);
    await ticket.save();

    await logTicketActivity({
      ticketId: ticket._id,
      actor: req.user,
      actionType: 'ATTACHMENT_ADDED',
      description: `${req.user.name} uploaded ${newFiles.length} attachment(s).`,
      metadata: { filenames: newFiles.map((f) => f.originalName) },
    });

    const populated = await populateTicketQuery(Ticket.findById(ticket._id));
    res.json({ ticket: populated });
  } catch (error) {
    next(error);
  }
};
