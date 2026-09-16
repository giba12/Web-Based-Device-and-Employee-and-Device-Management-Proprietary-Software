import express from 'express';
import {
  createTicket,
  getAllTickets,
  updateTicketStatus
} from '../controllers/ticketController.js';
import {verifyToken} from "../controllers/verifyTokenController.js";
import checkRole from '../middleware/authorizeRole.js';
import { verifyRoleToken } from '../middleware/auth.js'

const router = express.Router();

// All users can create tickets
router.post('/', verifyRoleToken, createTicket);

// Admin/IT can view all tickets
router.get('/', verifyRoleToken, checkRole(['Admin', 'IT']), getAllTickets);

// Admin/IT can update ticket status
router.put('/:id/status', verifyRoleToken, checkRole(['Admin', 'IT']), updateTicketStatus);

export default router;
