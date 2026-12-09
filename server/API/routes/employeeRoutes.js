import express from "express";
import Employee from "../models/Employee.js";
import { verifyIdToken } from "../middleware/verifyToken.js";
import { verifyToken } from "../controllers/verifyTokenController.js";
import { verifyRoleToken } from "../middleware/auth.js";
import checkRole from "../middleware/authorizeRole.js";
import { getProfile, updateProfile, deleteEmployee } from '../controllers/employeeController.js';

const router = express.Router();

// Fields a user may change on their own profile. Role, IDs and credentials are
// deliberately absent.
const SELF_EDITABLE_FIELDS = [
  "name", "email", "phone", "dob", "gender", "maritalStatus", "jobTitle"
];

// Directory listing (any signed-in employee)
router.get("/", verifyToken, async (req, res) => {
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
    const body = req.body ?? {};
    const updates = Object.fromEntries(
      SELF_EDITABLE_FIELDS
        .filter((field) => body[field] !== undefined)
        .map((field) => [field, body[field]])
    );

    const employee = await Employee.findOneAndUpdate(
      { firebaseUid: uid },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    res.json({ message: 'Profile updated', employee });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post("/firebase", verifyRoleToken, checkRole(['Admin', 'HR']), async (req, res) => {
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