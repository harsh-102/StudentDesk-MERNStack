import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Counter from '../models/Counter.js';
import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import TicketActivity from '../models/TicketActivity.js';

dotenv.config();

export const seedDatabase = async ({ force = false } = {}) => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    return { skipped: true };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Counter.deleteMany({}),
      Ticket.deleteMany({}),
      Comment.deleteMany({}),
      TicketActivity.deleteMany({}),
    ]);
  }

  // 1. Seed Categories
  const categories = await Category.insertMany([
    {
      name: 'Network',
      slug: 'network',
      description: 'Campus Wi-Fi connectivity, hostel routers, VPN, and authentication errors.',
      defaultPriority: 'High',
      slaHours: 8,
      recommendedSpecialization: 'Network Engineer',
      icon: 'wifi',
    },
    {
      name: 'College Email',
      slug: 'college-email',
      description: 'University email access, password resets, MFA lockouts, and mailbox quotas.',
      defaultPriority: 'Medium',
      slaHours: 12,
      recommendedSpecialization: 'IT Technician',
      icon: 'mail',
    },
    {
      name: 'Computer Labs',
      slug: 'computer-labs',
      description: 'Lab workstation crashes, software licenses, OS login issues, and peripherals.',
      defaultPriority: 'Medium',
      slaHours: 16,
      recommendedSpecialization: 'IT Technician',
      icon: 'monitor',
    },
    {
      name: 'LMS',
      slug: 'lms',
      description: 'Learning Management System course enrollment, quiz uploads, and video playback.',
      defaultPriority: 'High',
      slaHours: 10,
      recommendedSpecialization: 'LMS & Portal Developer',
      icon: 'book-open',
    },
    {
      name: 'Student Portal',
      slug: 'student-portal',
      description: 'Attendance, timetable, exam registration, and fee receipt portal errors.',
      defaultPriority: 'High',
      slaHours: 12,
      recommendedSpecialization: 'LMS & Portal Developer',
      icon: 'layout',
    },
    {
      name: 'Printers & Equipment',
      slug: 'printers-equipment',
      description: 'Library printers, classroom projectors, smartboards, and scanner jams.',
      defaultPriority: 'Low',
      slaHours: 24,
      recommendedSpecialization: 'Hardware & Printer Specialist',
      icon: 'printer',
    },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.name, c]));

  // 2. Seed Users across all 3 roles
  const [studentPass, adminPass, agentPass] = await Promise.all([
    User.hashPassword('Student@123'),
    User.hashPassword('Admin@123'),
    User.hashPassword('Agent@123'),
  ]);

  const users = await User.insertMany([
    {
      name: 'Student A',
      email: 'student.a@university.edu',
      passwordHash: studentPass,
      role: 'user',
      studentId: 'STU-2026-0142',
      department: 'Computer Science',
      phone: '+91 98765 43210',
      avatarColor: '#2563eb',
    },
    {
      name: 'Ananya Sharma',
      email: 'ananya@university.edu',
      passwordHash: studentPass,
      role: 'user',
      studentId: 'STU-2026-0218',
      department: 'Electrical Engineering',
      phone: '+91 98111 22334',
      avatarColor: '#0284c7',
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@university.edu',
      passwordHash: studentPass,
      role: 'user',
      studentId: 'STU-2026-0309',
      department: 'Mechanical Engineering',
      phone: '+91 98222 33445',
      avatarColor: '#7c3aed',
    },
    {
      name: 'Admin',
      email: 'admin@university.edu',
      passwordHash: adminPass,
      role: 'admin',
      department: 'Central IT Operations',
      specialization: 'IT Service Desk Manager',
      phone: '+91 98000 10001',
      avatarColor: '#0f172a',
    },
    {
      name: 'Rahul',
      email: 'rahul.net@university.edu',
      passwordHash: agentPass,
      role: 'agent',
      department: 'Network Infrastructure',
      specialization: 'Network Engineer',
      phone: '+91 98000 20001',
      avatarColor: '#0d9488',
    },
    {
      name: 'Priya Nair',
      email: 'priya.lms@university.edu',
      passwordHash: agentPass,
      role: 'agent',
      department: 'Academic Software Systems',
      specialization: 'LMS & Portal Developer',
      phone: '+91 98000 20002',
      avatarColor: '#6366f1',
    },
    {
      name: 'Vikram Patel',
      email: 'vikram.it@university.edu',
      passwordHash: agentPass,
      role: 'agent',
      department: 'Campus Labs & Hardware',
      specialization: 'IT Technician',
      phone: '+91 98000 20003',
      avatarColor: '#d97706',
    },
  ]);

  const studentA = users[0];
  const ananya = users[1];
  const rohan = users[2];
  const admin = users[3];
  const rahul = users[4];
  const priya = users[5];
  const vikram = users[6];

  const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
  const hoursFromNow = (h) => new Date(Date.now() + h * 60 * 60 * 1000);

  // 3. Seed Tickets (including Scenario #HD1024)
  const ticket1024 = await Ticket.create({
    ticketNumber: 'HD1024',
    title: 'Unable to connect to campus Wi-Fi',
    description:
      'I am unable to connect to the university Wi-Fi network from my hostel room. It keeps showing an authentication error even though my credentials are correct.',
    category: 'Network',
    categoryId: catMap['Network']._id,
    priority: 'High',
    status: 'In Progress',
    location: 'Hostel Block B - Room 204',
    deviceInfo: 'MacBook Air M2 / macOS',
    reporter: studentA._id,
    assignedAgent: rahul._id,
    assignedBy: admin._id,
    assignedAt: hoursAgo(4),
    dueAt: hoursFromNow(4),
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(2),
  });

  await Comment.insertMany([
    {
      ticketId: ticket1024._id,
      author: rahul._id,
      authorRole: 'agent',
      message:
        'We are investigating the authentication issue. Could you confirm whether other devices are facing the same problem?',
      commentType: 'info_request',
      createdAt: hoursAgo(3),
    },
    {
      ticketId: ticket1024._id,
      author: studentA._id,
      authorRole: 'user',
      message:
        'Yes, my Android phone is also getting the same 802.1X RADIUS authentication failed prompt in Block B.',
      commentType: 'public',
      createdAt: hoursAgo(2.5),
    },
  ]);

  await TicketActivity.insertMany([
    {
      ticketId: ticket1024._id,
      actor: studentA._id,
      actorName: studentA.name,
      actorRole: 'user',
      actionType: 'CREATED',
      description: 'Ticket created by Student A.',
      createdAt: hoursAgo(5),
    },
    {
      ticketId: ticket1024._id,
      actor: admin._id,
      actorName: admin.name,
      actorRole: 'admin',
      actionType: 'ASSIGNED',
      description: 'Assigned to Rahul (Network Engineer) by Admin.',
      createdAt: hoursAgo(4),
    },
    {
      ticketId: ticket1024._id,
      actor: admin._id,
      actorName: admin.name,
      actorRole: 'admin',
      actionType: 'STATUS_CHANGED',
      description: 'Status changed to In Progress.',
      createdAt: hoursAgo(3.9),
    },
    {
      ticketId: ticket1024._id,
      actor: rahul._id,
      actorName: rahul.name,
      actorRole: 'agent',
      actionType: 'COMMENT_ADDED',
      description: 'Comment added by Rahul.',
      createdAt: hoursAgo(3),
    },
    {
      ticketId: ticket1024._id,
      actor: studentA._id,
      actorName: studentA.name,
      actorRole: 'user',
      actionType: 'COMMENT_ADDED',
      description: 'Comment added by Student A.',
      createdAt: hoursAgo(2.5),
    },
  ]);

  const ticket1023 = await Ticket.create({
    ticketNumber: 'HD1023',
    title: 'LMS quiz submission throwing 504 Gateway Timeout',
    description:
      'During the CS302 Data Structures mid-semester quiz, clicking Submit results in a 504 timeout page. Screenshots attached in notes.',
    category: 'LMS',
    categoryId: catMap['LMS']._id,
    priority: 'Critical',
    status: 'Resolved',
    location: 'Academic Block A - Lecture Hall 3',
    deviceInfo: 'Windows 11 / Chrome 131',
    reporter: studentA._id,
    assignedAgent: priya._id,
    assignedBy: admin._id,
    assignedAt: hoursAgo(22),
    dueAt: hoursAgo(18),
    resolvedAt: hoursAgo(16),
    resolutionSummary:
      'Increased upstream proxy timeout and scaled LMS database connection pool for peak quiz traffic.',
    createdAt: hoursAgo(24),
    updatedAt: hoursAgo(16),
  });

  await Comment.insertMany([
    {
      ticketId: ticket1023._id,
      author: priya._id,
      authorRole: 'agent',
      message:
        'Identified connection pool saturation on the LMS quiz microservice during concurrent submissions. Scaling replicas and increasing timeout now.',
      commentType: 'internal_note',
      createdAt: hoursAgo(20),
    },
    {
      ticketId: ticket1023._id,
      author: priya._id,
      authorRole: 'agent',
      message:
        'The LMS gateway timeout has been fixed and your quiz attempt was saved cleanly. Please verify your submission status.',
      commentType: 'resolution',
      createdAt: hoursAgo(16),
    },
  ]);

  await TicketActivity.insertMany([
    {
      ticketId: ticket1023._id,
      actor: studentA._id,
      actorName: studentA.name,
      actorRole: 'user',
      actionType: 'CREATED',
      description: 'Ticket created by Student A.',
      createdAt: hoursAgo(24),
    },
    {
      ticketId: ticket1023._id,
      actor: admin._id,
      actorName: admin.name,
      actorRole: 'admin',
      actionType: 'ASSIGNED',
      description: 'Assigned to Priya Nair (LMS & Portal Developer) by Admin.',
      createdAt: hoursAgo(22),
    },
    {
      ticketId: ticket1023._id,
      actor: priya._id,
      actorName: priya.name,
      actorRole: 'agent',
      actionType: 'STATUS_CHANGED',
      description: 'Status changed to In Progress.',
      createdAt: hoursAgo(21),
    },
    {
      ticketId: ticket1023._id,
      actor: priya._id,
      actorName: priya.name,
      actorRole: 'agent',
      actionType: 'RESOLVED',
      description: 'Status changed to Resolved.',
      createdAt: hoursAgo(16),
    },
  ]);

  const ticket1022 = await Ticket.create({
    ticketNumber: 'HD1022',
    title: 'College email SSO keeps looping on two-factor verification',
    description:
      'Every time I sign into webmail.university.edu, the MFA prompt loops back to the login page after entering my 6-digit authenticator code.',
    category: 'College Email',
    categoryId: catMap['College Email']._id,
    priority: 'High',
    status: 'Open',
    location: 'Off-campus / Remote',
    deviceInfo: 'iPhone 15 / Safari',
    reporter: ananya._id,
    dueAt: hoursFromNow(5),
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(2),
  });

  await TicketActivity.create({
    ticketId: ticket1022._id,
    actor: ananya._id,
    actorName: ananya.name,
    actorRole: 'user',
    actionType: 'CREATED',
    description: 'Ticket created by Ananya Sharma.',
    createdAt: hoursAgo(2),
  });

  const ticket1021 = await Ticket.create({
    ticketNumber: 'HD1021',
    title: 'MATLAB license expired on 6 workstations in Lab 4',
    description:
      'Seats 12 through 17 in Engineering Computer Lab 4 show License Manager Error -96 when launching MATLAB R2025b.',
    category: 'Computer Labs',
    categoryId: catMap['Computer Labs']._id,
    priority: 'High',
    status: 'Assigned',
    location: 'Engineering Block - Lab 4',
    deviceInfo: 'Dell OptiPlex 7010 / Ubuntu 24.04',
    reporter: rohan._id,
    assignedAgent: vikram._id,
    assignedBy: admin._id,
    assignedAt: hoursAgo(12),
    dueAt: hoursAgo(2), // Intentionally overdue so Admin overdue tracker showcases live SLA alerts!
    createdAt: hoursAgo(18),
    updatedAt: hoursAgo(12),
  });

  await TicketActivity.insertMany([
    {
      ticketId: ticket1021._id,
      actor: rohan._id,
      actorName: rohan.name,
      actorRole: 'user',
      actionType: 'CREATED',
      description: 'Ticket created by Rohan Verma.',
      createdAt: hoursAgo(18),
    },
    {
      ticketId: ticket1021._id,
      actor: admin._id,
      actorName: admin.name,
      actorRole: 'admin',
      actionType: 'ASSIGNED',
      description: 'Assigned to Vikram Patel (IT Technician) by Admin.',
      createdAt: hoursAgo(12),
    },
  ]);

  const ticket1020 = await Ticket.create({
    ticketNumber: 'HD1020',
    title: 'Library Floor 2 LaserJet printer paper jam & toner low warning',
    description:
      'The main student printer near Study Carrel 8 is blinking red with a duplex unit jam and refuses new print jobs.',
    category: 'Printers & Equipment',
    categoryId: catMap['Printers & Equipment']._id,
    priority: 'Low',
    status: 'Open',
    location: 'Central Library - Floor 2',
    deviceInfo: 'HP LaserJet Enterprise M611',
    reporter: studentA._id,
    dueAt: hoursFromNow(40),
    createdAt: hoursAgo(1),
    updatedAt: hoursAgo(1),
  });

  await TicketActivity.create({
    ticketId: ticket1020._id,
    actor: studentA._id,
    actorName: studentA.name,
    actorRole: 'user',
    actionType: 'CREATED',
    description: 'Ticket created by Student A.',
    createdAt: hoursAgo(1),
  });

  const ticket1019 = await Ticket.create({
    ticketNumber: 'HD1019',
    title: 'Student Portal fee receipt download generates blank PDF',
    description:
      'After paying semester tuition fees, clicking Download Receipt in Student Portal downloads a 0 KB PDF file.',
    category: 'Student Portal',
    categoryId: catMap['Student Portal']._id,
    priority: 'Medium',
    status: 'Closed',
    location: 'Main Campus',
    deviceInfo: 'Chrome / Windows 11',
    reporter: ananya._id,
    assignedAgent: priya._id,
    assignedBy: admin._id,
    assignedAt: hoursAgo(48),
    dueAt: hoursAgo(36),
    resolvedAt: hoursAgo(40),
    closedAt: hoursAgo(35),
    resolutionSummary: 'Regenerated PDF template service certificate and verified receipt rendering.',
    createdAt: hoursAgo(50),
    updatedAt: hoursAgo(35),
  });

  await TicketActivity.insertMany([
    {
      ticketId: ticket1019._id,
      actor: ananya._id,
      actorName: ananya.name,
      actorRole: 'user',
      actionType: 'CREATED',
      description: 'Ticket created by Ananya Sharma.',
      createdAt: hoursAgo(50),
    },
    {
      ticketId: ticket1019._id,
      actor: admin._id,
      actorName: admin.name,
      actorRole: 'admin',
      actionType: 'ASSIGNED',
      description: 'Assigned to Priya Nair (LMS & Portal Developer) by Admin.',
      createdAt: hoursAgo(48),
    },
    {
      ticketId: ticket1019._id,
      actor: priya._id,
      actorName: priya.name,
      actorRole: 'agent',
      actionType: 'RESOLVED',
      description: 'Status changed to Resolved.',
      createdAt: hoursAgo(40),
    },
    {
      ticketId: ticket1019._id,
      actor: ananya._id,
      actorName: ananya.name,
      actorRole: 'user',
      actionType: 'CLOSED',
      description: 'Ticket closed and confirmed resolved by Ananya Sharma.',
      createdAt: hoursAgo(35),
    },
  ]);

  // Counter starts at 1024 so the next new ticket gets HD1025
  await Counter.findByIdAndUpdate(
    'ticketNumber',
    { $set: { seq: 1024 } },
    { upsert: true, new: true }
  );

  return {
    skipped: false,
    counts: {
      users: users.length,
      categories: categories.length,
      tickets: 6,
    },
  };
};

const isDirectExecution = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase({ force: true });
      console.log('Database seeded successfully:', result);
      process.exit(0);
    } catch (error) {
      console.error('Failed to seed database:', error);
      process.exit(1);
    }
  })();
}
