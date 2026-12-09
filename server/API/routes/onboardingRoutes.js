
import express from "express";
import { onboardUser } from "../controllers/onboardingController.js";
import { verifyRoleToken } from "../middleware/auth.js";
import checkRole from "../middleware/authorizeRole.js";

const router = express.Router();

router.post("/", verifyRoleToken, checkRole(['Admin', 'HR']), onboardUser);

export default router; 