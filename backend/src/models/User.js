import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, default: '' },
  role: { type: String, enum: ['customer','workshop_owner','mechanic','admin'], default: 'customer' },
  workshop: { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', default: null },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
