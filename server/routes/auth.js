import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import LeaveBalance from '../models/LeaveBalance.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    console.log('Registration request received for email:', req.body?.email);
    const { email, password, full_name, department } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).send({ error: 'Email already in use' });

    const user = new User({ email, password, full_name, department });
    await user.save();

    // Create leave balance for the new user (equivalent to Supabase trigger)
    const leaveBalance = new LeaveBalance({ user_id: user._id });
    await leaveBalance.save();

    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET);
    res.status(201).send({ user, token });
  } catch (error) {
    console.error('Registration error details:', error);
    res.status(400).send({ error: error.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).send({ error: 'Invalid login credentials' });
    }
    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET);
    res.send({ user, token });
  } catch (error) {
    console.error('Login error details:', error);
    res.status(400).send({ error: error.message || 'Login failed' });
  }
});

router.get('/me', auth, async (req, res) => {
  res.send(req.user);
});

export default router;
