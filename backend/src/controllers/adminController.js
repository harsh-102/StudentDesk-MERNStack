import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import TicketActivity from '../models/TicketActivity.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const activeStatuses = ['Open', 'Assigned', 'In Progress', 'Awaiting Info', 'Reopened'];

    const [
      totalTickets,
      openCount,
      assignedCount,
      inProgressCount,
      awaitingInfoCount,
      resolvedCount,
      closedCount,
      reopenedCount,
      overdueCount,
      unassignedCount,
      priorityBreakdown,
      categoryBreakdown,
      agents,
      recentActivities,
      resolvedTickets,
    ] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'Open' }),
      Ticket.countDocuments({ status: 'Assigned' }),
      Ticket.countDocuments({ status: 'In Progress' }),
      Ticket.countDocuments({ status: 'Awaiting Info' }),
      Ticket.countDocuments({ status: 'Resolved' }),
      Ticket.countDocuments({ status: 'Closed' }),
      Ticket.countDocuments({ status: 'Reopened' }),
      Ticket.countDocuments({ dueAt: { $lt: now }, status: { $in: activeStatuses } }),
      Ticket.countDocuments({ assignedAgent: null, status: { $in: activeStatuses } }),
      Ticket.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Ticket.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      User.find({ role: 'agent', isActive: true }).select(
        'name email specialization department avatarColor'
      ),
      TicketActivity.find()
        .populate('ticketId', 'ticketNumber title status')
        .sort({ createdAt: -1 })
        .limit(12),
      Ticket.find({ resolvedAt: { $ne: null } }).select('createdAt resolvedAt'),
    ]);

    const agentWorkload = await Promise.all(
      agents.map(async (agent) => {
        const [activeAssigned, resolvedByAgent] = await Promise.all([
          Ticket.countDocuments({ assignedAgent: agent._id, status: { $in: activeStatuses } }),
          Ticket.countDocuments({
            assignedAgent: agent._id,
            status: { $in: ['Resolved', 'Closed'] },
          }),
        ]);
        return {
          ...agent.toObject(),
          activeAssigned,
          resolvedByAgent,
        };
      })
    );

    let avgResolutionHours = 0;
    if (resolvedTickets.length > 0) {
      const totalMs = resolvedTickets.reduce(
        (sum, t) => sum + Math.max(0, new Date(t.resolvedAt) - new Date(t.createdAt)),
        0
      );
      avgResolutionHours = Number((totalMs / resolvedTickets.length / (1000 * 60 * 60)).toFixed(1));
    }

    const unresolvedCount = openCount + assignedCount + inProgressCount + awaitingInfoCount + reopenedCount;

    res.json({
      summary: {
        totalTickets,
        unresolvedCount,
        openCount,
        assignedCount,
        inProgressCount,
        awaitingInfoCount,
        resolvedCount,
        closedCount,
        reopenedCount,
        overdueCount,
        unassignedCount,
        avgResolutionHours,
        resolutionRate:
          totalTickets > 0
            ? Math.round(((resolvedCount + closedCount) / totalTickets) * 100)
            : 0,
      },
      priorityBreakdown,
      categoryBreakdown,
      agentWorkload,
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { specialization: regex }, { studentId: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ users: users.map((u) => u.toSafeJSON()) });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, specialization, studentId, phone } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' });
    }
    if (!['user', 'admin', 'agent'].includes(role)) {
      return res.status(400).json({ message: 'Invalid user role' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'A user with this email already exists' });
    }

    const passwordHash = await User.hashPassword(password);
    const colors = ['#2563eb', '#0d9488', '#7c3aed', '#d97706', '#0284c7'];
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      department: department?.trim() || (role === 'agent' ? 'IT Support' : 'General'),
      specialization: specialization?.trim() || (role === 'agent' ? 'IT Technician' : ''),
      studentId: studentId?.trim() || '',
      phone: phone?.trim() || '',
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
    });

    res.status(201).json({ user: user.toSafeJSON() });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { role, isActive, specialization, department, name } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString() && isActive === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    if (role && ['user', 'admin', 'agent'].includes(role)) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (specialization !== undefined) user.specialization = specialization.trim();
    if (department !== undefined) user.department = department.trim();
    if (name !== undefined && name.trim().length >= 2) user.name = name.trim();

    await user.save();
    res.json({ user: user.toSafeJSON() });
  } catch (error) {
    next(error);
  }
};

export const getAgents = async (req, res, next) => {
  try {
    const activeStatuses = ['Open', 'Assigned', 'In Progress', 'Awaiting Info', 'Reopened'];
    const agents = await User.find({ role: 'agent', isActive: true }).sort({ name: 1 });
    const withCounts = await Promise.all(
      agents.map(async (agent) => {
        const activeTickets = await Ticket.countDocuments({
          assignedAgent: agent._id,
          status: { $in: activeStatuses },
        });
        return {
          ...agent.toSafeJSON(),
          activeTickets,
        };
      })
    );
    res.json({ agents: withCounts });
  } catch (error) {
    next(error);
  }
};
