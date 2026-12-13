import express from 'express';
import { getCategories, createCategory } from '../controllers/categoryController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorizeRoles('admin'), createCategory);

export default router;
