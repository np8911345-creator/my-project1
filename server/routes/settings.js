import express from 'express';
import Settings from '../models/Settings.js';
import User from '../models/User.js';
import { auth, managerAuth } from '../middleware/auth.js';

const router = express.Router();

// Get current settings
router.get('/', auth, async (req, res) => {
  try {
    console.log('Fetching settings for user:', req.user.email, 'Role:', req.user.role);
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }
    res.send(settings);
  } catch (error) {
    console.error('Fetch settings error:', error);
    res.status(500).send({ error: 'Failed to fetch settings' });
  }
});

// Update settings (Managers only)
router.patch('/', auth, managerAuth, async (req, res) => {
  try {
    console.log('Updating settings by user:', req.user.email, 'Role:', req.user.role);
    const { min_present_employees } = req.body;
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings({ min_present_employees });
    } else {
      settings.min_present_employees = min_present_employees;
      settings.updated_at = Date.now();
    }
    await settings.save();
    res.send(settings);
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(400).send({ error: 'Failed to update settings' });
  }
});

// List all employees (Managers only)
router.get('/employees', auth, managerAuth, async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password');
    res.send(employees);
  } catch (error) {
    res.status(500).send({ error: 'Failed to fetch employees' });
  }
});

// Create/Update employee (Managers only)
router.post('/employees', auth, managerAuth, async (req, res) => {
  try {
    const { email, password, full_name, department, role = 'employee' } = req.body;
    
    let user = await User.findOne({ email });
    if (user) {
      user.full_name = full_name;
      user.department = department;
      if (password) user.password = password;
      user.role = role;
    } else {
      user = new User({ email, password, full_name, department, role });
    }
    
    await user.save();
    res.send({ message: 'User updated successfully', user: { email, full_name, department, role } });
  } catch (error) {
    res.status(400).send({ error: error.message || 'Failed to manage employee' });
  }
});

export default router;
