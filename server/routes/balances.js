import express from 'express';
import LeaveBalance from '../models/LeaveBalance.js';
import { auth, managerAuth } from '../middleware/auth.js';

const router = express.Router();

// Get leave balance for current user
router.get('/me', auth, async (req, res) => {
  try {
    const balance = await LeaveBalance.findOne({ 
      user_id: req.user._id,
      year: new Date().getFullYear()
    });
    res.send(balance);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get all leave balances (Managers only)
router.get('/', auth, managerAuth, async (req, res) => {
  try {
    const balances = await LeaveBalance.find({ 
      year: new Date().getFullYear()
    }).populate('user_id', 'full_name email department');
    res.send(balances);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;
