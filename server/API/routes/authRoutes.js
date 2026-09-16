
import express from "express";
import {sessionLogin} from "../controllers/authController.js";
import {verifyToken} from "../controllers/verifyTokenController.js";
import {logoutHandler} from "../controllers/authLogoutController.js";
import {changePassword} from '../controllers/authController.js';
import { verifyFirebaseSession, verifyRoleToken } from "../middleware/auth.js";

export const router = express.Router();

router.post("/sessionLogin", sessionLogin);
router.post("/logout", logoutHandler); 
router.get('/verifyToken', verifyFirebaseSession, verifyRoleToken, verifyToken);  

// PUT /api/auth/change-password
// Protected: only a logged-in user can change their own password
router.put(
  '/change-password',
  verifyToken,
  changePassword
);