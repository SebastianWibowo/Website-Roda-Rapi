import {Router} from 'express';
import {protect} from '../middleware/auth.js';
import Vehicle from '../models/Vehicle.js';
import Workshop from '../models/Workshop.js';
import Booking from '../models/Booking.js';
import WorkOrder from '../models/WorkOrder.js';
import asyncHandler from '../utils/asyncHandler.js';
const router=Router(); router.get('/summary',protect,asyncHandler(async(req,res)=>{
 const role=req.user.role; let summary={role};
 if(role==='customer'){
  summary.vehicles=await Vehicle.countDocuments({owner:req.user._id});
  summary.bookings=await Booking.countDocuments({customer:req.user._id});
  summary.activeBookings=await Booking.countDocuments({customer:req.user._id,status:{$nin:['completed','rejected','cancelled']}});
 } else if(role==='workshop_owner'||role==='mechanic'){
  const workshop=req.user.workshop?._id||req.user.workshop;
  summary.bookings=workshop?await Booking.countDocuments({workshop}):0;
  summary.pending=workshop?await Booking.countDocuments({workshop,status:'pending'}):0;
  summary.workOrders=workshop?await WorkOrder.countDocuments({workshop}):0;
  summary.completed=workshop?await WorkOrder.countDocuments({workshop,workStatus:'completed'}):0;
 } else {
  summary.users=await (await import('../models/User.js')).default.countDocuments();
  summary.workshops=await Workshop.countDocuments();
  summary.bookings=await Booking.countDocuments();
  summary.pendingWorkshops=await Workshop.countDocuments({verified:false});
 }
 res.json(summary);
}));
export default router;
