import express from 'express';
import {
  createLog,
  getAllLogs, 
  getMyLogs
} from '../controllers/logController.js';
import {verifyToken} from "../controllers/verifyTokenController.js";
import checkRole from '../middleware/authorizeRole.js';

const router = express.Router();

// All users can create tickets
router.post('/', verifyToken, createLog);

// Admin/IT can view all tickets
router.get('/', verifyToken, checkRole(['Admin', 'IT']), getAllLogs);

// Employees can view their own tickets
router.get('/my', verifyToken, getMyLogs);

export default router;