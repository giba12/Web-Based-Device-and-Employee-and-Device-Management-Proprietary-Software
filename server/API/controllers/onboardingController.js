
import crypto from "crypto";
import bcrypt from "bcrypt";
import Employee from "../models/Employee.js";
import { sendEmail } from "../utils/sendEmail.js";
import admin from 'firebase-admin';

// Helper: generate a simple unique employee ID using the current timestamp
function generateEmployeeID() {
  return `EMP-${Date.now()}`;
}

// Helper: derive a username from the user’s name (e.g. "Jane Doe" → "jane.doe")
// You can adjust this to suit your conventions (e.g. remove spaces, lowercase, etc.)
function generateUserName(name) {
  return name.trim().toLowerCase().replace(/\s+/g, ".");
}

// Helper: generate a 16-character temporary password from a secure random source
function generateTempPassword() {
  return crypto.randomBytes(12).toString("base64url");
}

export const onboardUser = async (req, res) => {
  let firebaseUid; // outside try so a failed save can roll back the account
  try {
    //check for fields
    const { name, email, phone, department, jobTitle, role } = req.body;
    if (!name || !email || !phone || !department || !jobTitle || !role) {
      return res.status(400).json({ error: "All fields are required" });
    }


    //add user to firebase
    const password  = generateTempPassword(); //was tempPassword -> changed for firebase  

    const firebaseUser = await admin.auth().createUser({ email, password, displayName: name, });
    firebaseUid = firebaseUser.uid;
    console.log("[DEBUG] Firebase user created:", firebaseUid);
    
    // 1) Generate employeeID, username, and a temporary password:
    const employeeID    = generateEmployeeID();    
    const username      = generateUserName(name);  
    const hashedPassword = await bcrypt.hash(password, 10);

    // 2) Build the new Employee document to match your expanded schema:
    const newEmployee = new Employee({
      firebaseUid,
      employeeID,
      name,
      email,           // top‐level required
      phone,           // top‐level required
      department,
      jobTitle,
      roleType: role,      // must be one of ['Employee','IT','Admin','HR']
      username,        // must match the "username" field in Employee schema
      password: hashedPassword,

      // Default fields—can remain "N/A" or be removed if you prefer:
      deviceID:    "N/A",
      doc:         "N/A",
      vehicleType: "N/A",
      vehicleID:   "N/A",
      address:     "N/A",

      // Wrap contactInfo/emergencyInfo in arrays (per your schema):
      contactInfo: [
        { contactEmail: email, contactPhone: phone }
      ],
      emergencyInfo: [
        {
          contactEmail:   "emergency@example.com",
          emergencyPhone: "000-000-0000"
        }
      ]
    });

    // 3) Save to MongoDB
    await newEmployee.save();
    
    // 4) Send the onboarding email (with username + temporary password)
    await sendEmail(email, username, password);

    console.log("Employee onboarded:", { name, username, employeeID });
    return res.status(201).json({
      message: "Employee onboarded successfully",
      employee: {
        id: newEmployee._id,
        name: newEmployee.name,
        email: newEmployee.email,
        username: newEmployee.username,
        role: newEmployee.roleType
      }
    });

  } catch (err) {
    console.error("Onboarding to mongo failed:", err);
    //delete firebase user
    if (firebaseUid) {
      try {
        await admin.auth().deleteUser(firebaseUid);
        console.log("[BACKEND] Deleting firebase user due to mongo failure:", firebaseUid);
      } catch (deleteErr) {
        console.error("[ERROR] Failed to delete Firebase user during rollback:", deleteErr);
      }
    }
    return res
      .status(500)
      .json({ error: "Onboarding failed", details: err.message });
  }
};
