import mongoose from 'mongoose';

const leaveBalanceSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sick_leave: { type: Number, default: 10 },
  casual_leave: { type: Number, default: 10 },
  paid_leave: { type: Number, default: 15 },
  year: { type: Number, default: new Date().getFullYear() },
  created_at: { type: Date, default: Date.now }
});

leaveBalanceSchema.index({ user_id: 1, year: 1 }, { unique: true });

export default mongoose.model('LeaveBalance', leaveBalanceSchema);
