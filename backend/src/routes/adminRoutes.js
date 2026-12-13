import express from 'express';
import {
  getDashboardStats,
  getUsers,
  createUser,
  updateUser,
  getAgents,
} from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.post('/users', createUser);
router.patch('/users/:id', updateUser);
router.get('/agents', getAgents);

export default router;
