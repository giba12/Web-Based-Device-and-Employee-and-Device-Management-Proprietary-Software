
import express from "express";
import { removeFirebaseAccess, removeMongoUser, checkOrphanedMongoUser } from "../controllers/deboardingController.js";
import { verifyToken } from "../controllers/verifyTokenController.js";
import checkRole from "../middleware/authorizeRole.js";
 
export const router = express.Router();

const canOffboard = [verifyToken, checkRole(['Admin', 'HR'])];

router.post('/firebase', canOffboard, removeFirebaseAccess);
router.post('/mongo', canOffboard, removeMongoUser);
router.post('mongo/check-orphaned', canOffboard, checkOrphanedMongoUser);
 

