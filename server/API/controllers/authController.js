
import Employee from "../models/Employee.js";
import admin from "../firebaseServer/admin.js";
import { createSessionCookie, SESSION_DURATION } from "../firebaseServer/firebaseAuthServer.js";
import { generateRoleToken } from '../utils/jwtUtils.js';
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";


export const sessionLogin = async (req, res) => {
  try{
    const idToken = req.body.idToken;
    console.log("[Backend] Checking if Token Exists");
    
    if(!idToken) return res.status(400).json({error: "Missing Firebase ID token"});

    //finding firebase token
    console.log("[Backend] Checking if token can be verified");
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const uid = decodedToken.uid;
    console.log("[Backend] Firebase UID verified:", uid);

    //find user in mongo using firebase uid
    console.log("[Backend] Looking up MongoDB user with UID:", decodedToken.uid); //console.log("[Backend] Finding in mongo");
    const user = await Employee.findOne({ firebaseUid: uid });
    console.log("[Backend] MongoDB user with UID found:", decodedToken.uid);
    if (!user) return res.status(404).json({error: "User not found in MongoDB"});

    //use role from mongo to determine use access (not using firebase cuz idk how often you're changing roles)
    console.log("[Backend] Assigning role to user based on Mongo Role");
    const role = user.roleType ?? 'user'; 
    console.log("[DEBUG] MongoDB user found with role:", role);
    console.log("[DEBUG] Assigned role:", role);

    //create firebase cookie
    console.log("[Backend] Creating cookie");
    const sessionCookie = await admin.auth().createSessionCookie(idToken, {expiresIn: SESSION_DURATION});
    console.log("[DEBUG] Session cookie created:", !!sessionCookie);

    //role for app
    const payload = { uid, role };
    const appJwt = generateRoleToken(payload);
    console.log("[DEBUG] App JWT created successfully:", !!appJwt);
    console.log("[DEBUG] App JWT value:", appJwt);

    //return cookie & role jwt
    res.cookie("session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "development", 
      sameSite: "lax",
      maxAge: SESSION_DURATION,
    });

    res.status(200).json({
      message: "login successful",
      token: appJwt,
      user: {uid, role},
    });
  } catch (err) {
    console.error("Session logn failed:", err.message);
    res.status(401).json({ error: 'Unauthorized', details: err.message });
  }
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.userId;      
  const firebaseUid = req.user?.uid;

  if (!firebaseUid || !currentPassword || !newPassword) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const firebaseUser = await admin.auth().getUser(firebaseUid);

    const employee = await Employee.findOne({ firebaseUid });
    if (!employee) {
      return res.status(404).json({ message: "MongoDB user not found" });
    }

    // verify current password
    const isMatch = await bcrypt.compare(currentPassword, employee.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    // hash & save new password
    const salt = await bcrypt.genSalt(10);
    employee.password = await bcrypt.hash(newPassword, salt);
    await employee.save();
    console.log(`[DEBUG] MongoDB password updated for UID: ${firebaseUid}`);

    // firebase update password
    await admin.auth().updateUser(firebaseUid, { password: newPassword });
    console.log(`[DEBUG] Firebase password updated for UID: ${firebaseUid}`);

    return res.status(200).json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("[ERROR] Password update failed:", err);
    return res.status(500).json({ message: "Password update failed", error: err.message });
  }
};