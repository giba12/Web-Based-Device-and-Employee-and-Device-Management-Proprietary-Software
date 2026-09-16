
import admin from '../firebaseServer/admin.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { JWT_SECRET } from '../utils/jwtUtils.js';
import { verifySessionCookie } from "../firebaseServer/firebaseAuthServer.js";

dotenv.config();

export const verifyIdToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.warn('[WARN] No Authorization header or Bearer token');
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const idToken = authHeader.split(' ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.firebaseUser = decodedToken;

    console.log('[DEBUG] Firebase ID token verified for user:', decodedToken.uid);
    next();
  } catch (error) {
    console.error('[ERROR] Firebase ID token verification failed:', error.message);
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
  }
};

//check cookie in firebase
export const verifyFirebaseSession = async (req, res, next) =>{
  try{
    //find cookie
    const sessionCookie = req.cookies.session;
    if(!sessionCookie){
      console.warn("[WARN] No session cookie found");
      return res.status(401).json({message: "Unauthorized/ no cookie"});
    }

    //verify cookie session
    const decoded = await admin.auth().verifySessionCookie(sessionCookie, true);
    req.firebaseUser = decoded;

    console.log("[DEBUG] Firebase session verified:", decoded.uid);
    next();
  }catch(err)
  {
    console.error("Could not verify firebase cookie session:", err.message);
    return res.status(401).json({message: "Invalid session cookie"});
  }
};


export const verifyRoleToken = (req, res, next) => {

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith(`Bearer `)) {
    console.warn("[WARN] No access header");
    return res.status(403).json({ message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(403).json({ message: 'Access denied. Invalid token format.' })
  } 

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; 
    console.log("[DEBUG] Appjwt verified for user:", decoded.uid);
    next(); 
  } catch (err) {
    console.error("app jwt failed:", err.message);
    return res.status(401).json({message: "Invalid or expired role token"});
  }
};