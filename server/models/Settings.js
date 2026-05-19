import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  min_present_employees: { type: Number, default: 5 },
  updated_at: { type: Date, default: Date.now }
});

export default mongoose.model('Settings', settingsSchema);
