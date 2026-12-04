import { Router } from 'express';
import WorkOrder from '../models/WorkOrder.js';
import Booking from '../models/Booking.js';
import { protect,allow } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
const router=Router(); router.use(protect);
router.get('/',asyncHandler(async(req,res)=>{
 let filter={};
 if(req.user.role==='customer'){
   const bookings=await Booking.find({customer:req.user._id}).select('_id');
   filter.booking={$in:bookings.map(b=>b._id)};
 } else if(req.user.role==='workshop_owner'||req.user.role==='mechanic'){
   filter.workshop=req.user.workshop?._id||req.user.workshop;
   if(req.user.role==='mechanic')filter.mechanic=req.user._id;
 }
 res.json(await WorkOrder.find(filter).populate({path:'booking',populate:[{path:'customer',select:'name phone'},{path:'vehicle'}]}).populate('mechanic','name').sort({createdAt:-1}));
}));
router.post('/',allow('workshop_owner'),asyncHandler(async(req,res)=>{
 const b=await Booking.findById(req.body.booking);
 if(!b||String(b.workshop)!==String(req.user.workshop?._id||req.user.workshop))return res.status(400).json({message:'Booking tidak valid untuk bengkel ini.'});
 if(await WorkOrder.findOne({booking:b._id}))return res.status(409).json({message:'Work order sudah dibuat.'});
 const wo=await WorkOrder.create({booking:b._id,workshop:b.workshop,mechanic:req.body.mechanic||null});
 b.status='inspection'; await b.save(); res.status(201).json(wo);
}));
router.patch('/:id/estimate',allow('workshop_owner','mechanic'),asyncHandler(async(req,res)=>{
 const wo=await WorkOrder.findById(req.params.id); if(!wo)return res.status(404).json({message:'Work order tidak ditemukan.'});
 if(String(wo.workshop)!==String(req.user.workshop?._id||req.user.workshop))return res.status(403).json({message:'Tidak berwenang.'});
 const items=Array.isArray(req.body.items)?req.body.items:[];
 wo.diagnosis=req.body.diagnosis||''; wo.items=items;
 wo.estimateTotal=items.reduce((s,i)=>s+(Number(i.quantity)||0)*(Number(i.unitPrice)||0),0);
 wo.customerApproval='pending'; wo.workStatus='waiting_approval';
 await wo.save(); await Booking.findByIdAndUpdate(wo.booking,{status:'estimate_pending'});
 res.json(wo);
}));
router.patch('/:id/approval',allow('customer'),asyncHandler(async(req,res)=>{
 const wo=await WorkOrder.findById(req.params.id).populate('booking');
 if(!wo||String(wo.booking.customer)!==String(req.user._id))return res.status(404).json({message:'Work order tidak ditemukan.'});
 if(!['approved','rejected'].includes(req.body.approval))return res.status(400).json({message:'Pilihan persetujuan tidak valid.'});
 wo.customerApproval=req.body.approval;
 if(req.body.approval==='approved'){wo.workStatus='in_progress';await Booking.findByIdAndUpdate(wo.booking._id,{status:'in_progress'});}
 await wo.save(); res.json(wo);
}));
router.patch('/:id/status',allow('workshop_owner','mechanic'),asyncHandler(async(req,res)=>{
 const wo=await WorkOrder.findById(req.params.id); if(!wo)return res.status(404).json({message:'Work order tidak ditemukan.'});
 if(String(wo.workshop)!==String(req.user.workshop?._id||req.user.workshop))return res.status(403).json({message:'Tidak berwenang.'});
 const {workStatus,finalTotal,completionNote,paymentStatus,paymentMethod}=req.body;
 if(workStatus&&!['in_progress','completed'].includes(workStatus))return res.status(400).json({message:'Status pengerjaan tidak valid.'});
 if(workStatus==='in_progress'&&wo.customerApproval!=='approved')return res.status(400).json({message:'Pelanggan harus menyetujui estimasi terlebih dahulu.'});
 if(workStatus)wo.workStatus=workStatus;
 if(finalTotal!==undefined)wo.finalTotal=Number(finalTotal);
 if(completionNote!==undefined)wo.completionNote=completionNote;
 if(paymentStatus)wo.paymentStatus=paymentStatus;
 if(paymentMethod)wo.paymentMethod=paymentMethod;
 await wo.save();
 if(workStatus==='completed')await Booking.findByIdAndUpdate(wo.booking,{status:wo.paymentStatus==='paid'?'completed':'payment_pending'});
 if(wo.paymentStatus==='paid'&&wo.workStatus==='completed')await Booking.findByIdAndUpdate(wo.booking,{status:'completed'});
 res.json(wo);
}));
export default router;
