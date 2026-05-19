import express from 'express';
import LeaveRequest from '../models/LeaveRequest.js';
import Notification from '../models/Notification.js';
import LeaveBalance from '../models/LeaveBalance.js';
import Settings from '../models/Settings.js';
import User from '../models/User.js';
import { auth, managerAuth } from '../middleware/auth.js';

const router = express.Router();

// Create leave request
router.post('/', auth, async (req, res) => {
  try {
    const { leave_type, start_date, end_date, days_count } = req.body;
    
    const leaveRequest = new LeaveRequest({
      ...req.body,
      user_id: req.user._id,
      status: 'pending'
    });

    // Automatic/AI Approval Logic
    if (leave_type !== 'sick') {
      const settings = await Settings.findOne() || { min_present_employees: 5 };
      const totalEmployees = await User.countDocuments({ role: 'employee' });
      
      // Count employees on leave during this period
      const overlappingLeaves = await LeaveRequest.find({
        status: 'approved',
        $or: [
          { start_date: { $lte: new Date(end_date) }, end_date: { $gte: new Date(start_date) } }
        ]
      }).distinct('user_id');

      const currentlyPresent = totalEmployees - overlappingLeaves.length;

      if (currentlyPresent > settings.min_present_employees) {
        leaveRequest.status = 'approved';
        leaveRequest.reviewed_at = new Date();
        // reviewed_by could be a special 'AI' user or null
        
        // Update balance immediately for auto-approval
        const balance = await LeaveBalance.findOne({
          user_id: req.user._id,
          year: new Date().getFullYear()
        });
        if (balance) {
          const balanceKey = `${leave_type}_leave`;
          balance[balanceKey] -= days_count;
          await balance.save();
        }

        // Create notification
        const notification = new Notification({
          user_id: req.user._id,
          message: `Your ${leave_type} leave request has been automatically approved by AI.`,
          type: 'success'
        });
        await notification.save();
      }
    }

    await leaveRequest.save();
    res.status(201).send(leaveRequest);
  } catch (error) {
    console.error('Create leave error:', error);
    res.status(400).send({ error: error.message || 'Failed to create leave request' });
  }
});

// Get user's leave requests (or all for managers)
router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'manager' ? {} : { user_id: req.user._id };
    const requests = await LeaveRequest.find(query).populate('user_id', 'full_name email department').sort({ created_at: -1 });
    res.send(requests);
  } catch (error) {
    console.error('Fetch leaves error:', error);
    res.status(500).send({ error: 'Failed to fetch leave requests' });
  }
});

// Update leave request status (Managers only)
router.patch('/:id', auth, managerAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const request = await LeaveRequest.findById(req.params.id);
    if (!request) return res.status(404).send({ error: 'Leave request not found' });

    if (request.status !== 'pending') {
      return res.status(400).send({ error: 'Leave request already processed' });
    }

    // Manual approval restriction: Managers can only manually approve/reject SICK leaves
    if (request.leave_type !== 'sick') {
      return res.status(403).send({ error: 'Only sick leaves can be manually processed by managers. Others are handled by AI.' });
    }

    request.status = status;
    request.reviewed_by = req.user._id;
    request.reviewed_at = new Date();
    await request.save();

    // If approved, update the user's leave balance
    if (status === 'approved') {
      const balance = await LeaveBalance.findOne({
        user_id: request.user_id,
        year: new Date().getFullYear()
      });

      if (balance) {
        const balanceKey = `${request.leave_type}_leave`;
        balance[balanceKey] -= request.days_count;
        await balance.save();
      }
    }

    // Create notification for the user
    const notification = new Notification({
      user_id: request.user_id,
      message: `Your leave request for ${request.leave_type} leave from ${new Date(request.start_date).toLocaleDateString()} to ${new Date(request.end_date).toLocaleDateString()} has been ${status}.`,
      type: status === 'approved' ? 'success' : 'error'
    });
    await notification.save();

    res.send(request);
  } catch (error) {
    console.error('Update leave error:', error);
    res.status(400).send({ error: error.message || 'Failed to update leave request' });
  }
});

export default router;
