import Employee from '../models/Employee.js';

// GET /api/employees/:id
export const getProfile = async (req, res) => {
  try {
    const uid = decodedToken.uid;
    const emp = await Employee.findOne({ firebaseUid: req.user.uid });

    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    return res.json({ success: true, employee: emp });
  } catch (err) {
    console.error('getProfile error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/employees/me
export const updateProfile = async (req, res) => {
  try {
    const updates = {
      name:           req.body.name,
      email:          req.body.email,
      phone:          req.body.phone,
      dob:            req.body.dob,
      gender:         req.body.gender,
      maritalStatus:  req.body.maritalStatus,
      jobTitle:       req.body.jobTitle
    }; 

    const emp = await Employee.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    return res.json({ success: true, employee: emp });
  } catch (err) {
    console.error('updateProfile error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/employees/:id
export const deleteEmployee = async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    return res.json({ success: true, message: `Employee ${deleted.name} deleted successfully.` });
  } catch (err) {
    console.error('deleteEmployee error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};