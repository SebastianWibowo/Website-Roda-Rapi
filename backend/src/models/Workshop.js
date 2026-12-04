import mongoose from 'mongoose';
const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  durationMinutes: { type: Number, default: 60 }
}, { _id: true });
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true },
  phone: { type: String, default: '' },
  description: { type: String, default: '' },
  services: [serviceSchema],
  verified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Workshop', schema);
