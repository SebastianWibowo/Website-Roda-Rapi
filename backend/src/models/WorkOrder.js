import mongoose from 'mongoose';
const itemSchema = new mongoose.Schema({ name: String, quantity: {type:Number,default:1}, unitPrice: {type:Number,default:0} });
const schema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  workshop: { type: mongoose.Schema.Types.ObjectId, ref: 'Workshop', required: true },
  mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  diagnosis: { type: String, default: '' },
  items: [itemSchema],
  estimateTotal: { type: Number, default: 0 },
  customerApproval: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  workStatus: { type: String, enum: ['inspection','waiting_approval','in_progress','completed'], default: 'inspection' },
  finalTotal: { type: Number, default: 0 },
  paymentMethod: { type: String, enum: ['cash','bank_transfer','other'], default: 'cash' },
  paymentStatus: { type: String, enum: ['unpaid','paid'], default: 'unpaid' },
  completionNote: { type: String, default: '' }
}, { timestamps: true });
export default mongoose.model('WorkOrder', schema);
