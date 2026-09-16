
import express from "express";
import verifySession from "../middleware/verifySession.js";
import { verifyToken } from "../controllers/verifyTokenController.js";

export const router = express.Router();

router.get("/session-protected", verifySession, (req, res) => {
    res.send({uid: req.user.uid, email: req.user.email });
});

router.get("/token-protected", verifyToken, (req, res) =>{
    res.send({uid: req.user.uid, email: req.user.email});
});
