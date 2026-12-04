import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  workshop: { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  services: [{ name: String, price: Number }],
  requestedAt: { type: Date, required: true },
  complaint: { type: String, default: '' },
  status: { type: String, enum: ['pending','confirmed','rejected','checked_in','queued','inspection','estimate_pending','in_progress','payment_pending','completed','cancelled'], default: 'pending' },
  ownerNote: { type: String, default: '' }
}, { timestamps: true });
export default mongoose.model('Booking', schema);
