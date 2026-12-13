import express from 'express';
import {
  createTicket,
  getTickets,
  getTicketById,
  assignTicket,
  updateTicketStatus,
  updateTicketPriority,
  addAttachments,
} from '../controllers/ticketController.js';
import { addComment } from '../controllers/commentController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getTickets);
router.post('/', upload.array('attachments', 5), createTicket);
router.get('/:id', getTicketById);
router.patch('/:id/assign', authorizeRoles('admin'), assignTicket);
router.patch('/:id/status', updateTicketStatus);
router.patch('/:id/priority', authorizeRoles('admin'), updateTicketPriority);
router.post('/:id/attachments', upload.array('attachments', 5), addAttachments);
router.post('/:id/comments', upload.array('attachments', 3), addComment);

export default router;
