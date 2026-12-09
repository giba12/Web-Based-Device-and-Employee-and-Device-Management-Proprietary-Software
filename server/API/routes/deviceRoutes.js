import express from "express";
import Device from "../models/Device.js";
import Employee from "../models/Employee.js";
import { generateDeviceId } from "../utils/idGenerator.js";
import { verifyRoleToken } from "../middleware/auth.js";
import checkRole from "../middleware/authorizeRole.js";

const router = express.Router();

// CREATE device (Admin only)
router.post(
  '/', 
  verifyRoleToken,
  checkRole(['Admin']),
  async (req, res) => {
    try {
      // Generate a new deviceID to match schema
      const deviceID = await generateDeviceId();
      // Spread the body and explicitly set deviceID
      const device = new Device({
        ...req.body,
        deviceID,
        assignedTo: null
      });
      await device.save();
      return res.status(201).json({ success: true, device });
    } catch (err) {
      console.error('Create device error:', err);
      return res.status(400).json({ success: false, error: err.message });
    }
  }
);

// READ all devices (Admin/IT/HR)
router.get(
  '/',
  verifyRoleToken,
  checkRole(['Admin', 'IT', 'HR']),
  async (req, res) => {
    try {
      const devices = await Device.find().populate('assignedTo', 'name');
      return res.json({ success: true, devices });
    } catch (err) {
      console.error('Fetch devices error:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
);

// READ single device (Admin/IT/HR)
router.get(
  '/:id',
  verifyRoleToken,
  checkRole(['Admin', 'IT', 'HR']),
  async (req, res) => {
    try {
      const device = await Device.findById(req.params.id).populate('assignedTo', 'name');
      if (!device) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }
      return res.json({ success: true, device });
    } catch (err) {
      console.error('Fetch device error:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
);

// UPDATE device (Admin or Manager)
router.put(
  '/:id',
  verifyRoleToken,
  checkRole(['Admin', 'manager']),
  async (req, res) => {
    try {
      const updated = await Device.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }
      return res.json({ success: true, device: updated });
    } catch (err) {
      console.error('Update device error:', err);
      return res.status(400).json({ success: false, error: err.message });
    }
  }
);

// DELETE device (Admin only)
router.delete(
  '/:id',
  verifyRoleToken,
  checkRole(['Admin']),
  async (req, res) => {
    try {
      await Device.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Device deleted' });
    } catch (err) {
      console.error('Delete device error:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
);

// ASSIGN a device to an employee (Admin/IT only)
router.put(
  '/:id/assign',
  verifyRoleToken,
  checkRole(['Admin', 'IT']),
  async (req, res) => {
    try {
      const { employeeId } = req.body;
      const emp = await Employee.findById(employeeId);
      if (!emp) {
        return res.status(404).json({ success: false, error: 'Employee not found' });
      }
      const updated = await Device.findByIdAndUpdate(
        req.params.id,
        { assignedTo: employeeId },
        { new: true }
      ).populate('assignedTo', 'name');
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }
      return res.json({ success: true, device: updated });
    } catch (err) {
      console.error('Assign device error:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;

