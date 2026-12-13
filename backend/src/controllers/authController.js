import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const AVATAR_COLORS = ['#2563eb', '#0d9488', '#7c3aed', '#d97706', '#e11d48', '#0284c7'];

const signToken = (userId) =>
  jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'studentdesk_dev_secret_change_in_production',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

export const register = async (req, res, next) => {
  try {
    const { name, email, password, studentId, department, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await User.hashPassword(password);
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'user',
      studentId: studentId?.trim() || '',
      department: department?.trim() || 'Computer Science',
      phone: phone?.trim() || '',
      avatarColor,
      lastLoginAt: new Date(),
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated. Contact IT Admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken(user._id);
    res.json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, department, phone, studentId } = req.body;
    if (name !== undefined && name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters' });
    }

    if (name !== undefined) req.user.name = name.trim();
    if (department !== undefined) req.user.department = department.trim();
    if (phone !== undefined) req.user.phone = phone.trim();
    if (studentId !== undefined) req.user.studentId = studentId.trim();

    await req.user.save();
    res.json({ user: req.user.toSafeJSON() });
  } catch (error) {
    next(error);
  }
};
