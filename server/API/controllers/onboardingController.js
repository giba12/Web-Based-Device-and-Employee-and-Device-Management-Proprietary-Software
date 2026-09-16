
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

// Helper: generate an 8‐character temporary password (alphanumeric)
function generateTempPassword() {
  // This takes the last 8 chars of a base‐36 string. You can adjust complexity if needed.
  return Math.random().toString(36).slice(-8);
}

export const onboardUser = async (req, res) => {
  try {
    //check for fields
    const { name, email, phone, department, jobTitle, role } = req.body;
    if (!name || !email || !phone || !department || !jobTitle || !role) {
      return res.status(400).json({ error: "All fields are required" });
    }


    //add user to firebase
    const password  = generateTempPassword(); //was tempPassword -> changed for firebase  

    const firebaseUser = await admin.auth().createUser({ email, password, displayName: name, });
    const firebaseUid = firebaseUser.uid;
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
      password,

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
    
    console.log("Employee onboarded:", {
      name,
      username,
      employeeID,
      password //tempPassword
    });
    return res.status(201).json({
      message: "Employee onboarded successfully",
      employee: {
        id: newEmployee._id,
        name: newEmployee.name,
        email: newEmployee.email,
        username: newEmployee.username,
        role: newEmployee.role
      }
    });

    // 4) Send the onboarding email (with username + temporary password)
    await sendOnboardingEmail(email, username, tempPassword);

    console.log("Employee onboarded:", {
      name,
      username,
      employeeID,
      tempPassword
    });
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
    if (uid) {
  try {
    await admin.auth().deleteUser(uid);
    console.log("[BACKEND] Deleting firebase user due to mongo failure:", uid);
  } catch (deleteErr) {
    console.error("[ERROR] Failed to delete Firebase user during rollback:", deleteErr);
  }
}
    return res
      .status(500)
      .json({ error: "Onboarding failed", details: err.message });
  }
};
