import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import { logTicketActivity } from '../utils/activityLogger.js';

export const addComment = async (req, res, next) => {
  try {
    const { message, commentType = 'public', markStatus } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Access control
    if (req.user.role === 'user' && ticket.reporter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only comment on your own tickets' });
    }
    if (
      req.user.role === 'agent' &&
      (!ticket.assignedAgent || ticket.assignedAgent.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ message: 'You can only comment on tickets assigned to you' });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Comment message cannot be empty' });
    }

    // Students/users cannot create internal troubleshooting notes or info requests
    let effectiveType = commentType;
    if (req.user.role === 'user') {
      effectiveType = 'public';
    } else if (!['public', 'internal_note', 'info_request', 'resolution'].includes(commentType)) {
      effectiveType = 'public';
    }

    const attachments = (req.files || []).map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
    }));

    const comment = await Comment.create({
      ticketId: ticket._id,
      author: req.user._id,
      authorRole: req.user.role,
      message: message.trim(),
      commentType: effectiveType,
      attachments,
    });

    // Optional workflow status automation when replying or requesting info
    let statusUpdatedTo = null;
    if (req.user.role !== 'user' && effectiveType === 'info_request' && ticket.status !== 'Awaiting Info') {
      const prev = ticket.status;
      ticket.status = 'Awaiting Info';
      await ticket.save();
      statusUpdatedTo = 'Awaiting Info';
      await logTicketActivity({
        ticketId: ticket._id,
        actor: req.user,
        actionType: 'INFO_REQUESTED',
        description: `${req.user.name} requested additional information (Status changed to Awaiting Info).`,
        metadata: { fromStatus: prev, toStatus: 'Awaiting Info' },
      });
    } else if (req.user.role === 'user' && ticket.status === 'Awaiting Info') {
      const prev = ticket.status;
      ticket.status = 'In Progress';
      await ticket.save();
      statusUpdatedTo = 'In Progress';
      await logTicketActivity({
        ticketId: ticket._id,
        actor: req.user,
        actionType: 'STATUS_CHANGED',
        description: `Status changed to In Progress after reporter reply.`,
        metadata: { fromStatus: prev, toStatus: 'In Progress' },
      });
    } else if (
      req.user.role !== 'user' &&
      markStatus &&
      ['In Progress', 'Resolved'].includes(markStatus) &&
      ticket.status !== markStatus
    ) {
      const prev = ticket.status;
      ticket.status = markStatus;
      if (markStatus === 'Resolved') {
        ticket.resolvedAt = new Date();
        ticket.resolutionSummary = message.trim();
      }
      await ticket.save();
      statusUpdatedTo = markStatus;
      await logTicketActivity({
        ticketId: ticket._id,
        actor: req.user,
        actionType: markStatus === 'Resolved' ? 'RESOLVED' : 'STATUS_CHANGED',
        description: `Status changed to ${markStatus}.`,
        metadata: { fromStatus: prev, toStatus: markStatus },
      });
    }

    const actionType =
      effectiveType === 'internal_note' ? 'INTERNAL_NOTE_ADDED' : 'COMMENT_ADDED';
    const activityDescription =
      effectiveType === 'internal_note'
        ? `Internal troubleshooting note added by ${req.user.name}.`
        : `Comment added by ${req.user.name}.`;

    await logTicketActivity({
      ticketId: ticket._id,
      actor: req.user,
      actionType,
      description: activityDescription,
      metadata: {
        commentId: comment._id,
        commentType: effectiveType,
        preview: message.trim().slice(0, 90),
      },
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      'author',
      'name email role specialization avatarColor'
    );

    res.status(201).json({
      comment: populatedComment,
      statusUpdatedTo,
    });
  } catch (error) {
    next(error);
  }
};
