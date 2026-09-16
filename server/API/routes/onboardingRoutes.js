
import express from "express";
import { onboardUser } from "../controllers/onboardingController.js";

const router = express.Router();

router.post("/", onboardUser);

export default router; 