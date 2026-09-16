import express from "express";
import Employee from "../models/Employee.js";
import { verifyIdToken } from "../middleware/verifyToken.js";
import { getProfile, updateProfile, deleteEmployee } from '../controllers/employeeController.js';

const router = express.Router();

// Directory listing (no auth)
router.get("/", async (req, res) => {
  try {
    const employees = await Employee
      .find({}, "name department email firebaseUid")
      .sort({ name: 1 });
    return res.json(employees);
  } catch (err) {
    console.error("Error fetching employees:", err);
    return res.status(500).json({ error: "Failed to fetch employees" });
  } 
});

router.get('/me', verifyIdToken, async (req, res) => {
  try {
    const uid = req.firebaseUser.uid;
    // Fetch employee by uid from DB
    const employee = await Employee.findOne({ firebaseUid: uid });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ employee });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update your own profile
router.put('/me', verifyIdToken, async (req, res) => {
  try {
    const uid = req.firebaseUser.uid;
    const updates = req.body;

    // Example: update employee in DB by firebaseUid = uid
    const employee = await Employee.findOneAndUpdate(
      { firebaseUid: uid },
      updates,
      { new: true }
    );

    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    res.json({ message: 'Profile updated', employee });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post("/firebase", verifyIdToken, async (req, res) => {
  const { uid } = req.body;
   console.log(`[BACKEND DEBUG] user to be deleted: ${uid}`);
  if (!uid) return res.status(400).json({ message: 'UID is required.' });
    try {
    // Delete from Firebase Auth
    await admin.auth().deleteUser(uid);
    console.log('[DEBUG] firebase user deleted');

    // Delete from MongoDB
    const result = await Employee.findOne({ firebaseUid: uid });
    if (!result) {
      return res.status(404).json({ message: "MongoDB user not found." });
    }
    console.log(`[DEBUG] MongoDB user deleted: ${uid}`);

    res.json({ message: `User ${uid} deleted successfully.` });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Failed to delete user." });
  }
});

export default router;