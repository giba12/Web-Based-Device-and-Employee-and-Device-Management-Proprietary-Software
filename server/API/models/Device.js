// server/api/models/Device.js
import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema({
  deviceID:       { type: String, required: true },
  deviceType:     String,
  status:         String,
  // ← new field!
  assignedTo:     { type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null },
  userHistory: [{
    employeeID:   String,
    checkout:     Date,
    return:       Date
  }],
  softwareInstalled: String
});

const Device = mongoose.model("Device", deviceSchema);
export default Device;