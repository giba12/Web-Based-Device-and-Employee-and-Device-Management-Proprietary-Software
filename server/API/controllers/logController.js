import EmployeeLog from "../models/EmployeeLog.js";

// Create log
export const createLog = async (req, res) => {
  try {
    const { title, description, event, meta} = req.body; 
    if (!title || !event) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const employeeLog = new EmployeeLog({
      createdBy: req.user._id // populated by auth middleware
    });
    await employeeLog.save();
    res.status(201).json(employeeLog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all tickets (admin/IT only)
export const getAllLogs = async (req, res) => {
  try {
    const employeeLog = await EmployeeLog.find().populate('createdBy', 'name email role');
    res.json(employeeLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get my tickets (for employees)
export const getMyLogs = async (req, res) => {
  try {
    const employeeLog = await EmployeeLog.find({ createdBy: req.user._id });
    res.json(employeeLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};