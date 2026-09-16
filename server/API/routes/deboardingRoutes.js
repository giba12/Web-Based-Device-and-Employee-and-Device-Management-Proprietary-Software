
import express from "express";
import { removeFirebaseAccess, removeMongoUser, checkOrphanedMongoUser } from "../controllers/deboardingController.js";
import { verifyToken } from "../controllers/verifyTokenController.js";
 
export const router = express.Router();

router.post('/firebase', verifyToken, removeFirebaseAccess);
router.post('/mongo', verifyToken, removeMongoUser);
router.post('mongo/check-orphaned', checkOrphanedMongoUser);
 

