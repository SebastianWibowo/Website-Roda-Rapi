import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  plateNumber: { type: String, required: true, trim: true, uppercase: true },
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number },
  vehicleType: { type: String, enum: ['Motor','Mobil','Lainnya'], default: 'Motor' },
  odometer: { type: Number, default: 0 },
  notes: { type: String, default: '' }
}, { timestamps: true });
export default mongoose.model('Vehicle', schema);
