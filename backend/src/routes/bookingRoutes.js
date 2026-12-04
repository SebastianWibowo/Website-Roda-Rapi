import { Router } from 'express';
import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import Workshop from '../models/Workshop.js';
import { protect,allow } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
const router=Router(); router.use(protect);
router.get('/',asyncHandler(async(req,res)=>{
 let filter={};
 if(req.user.role==='customer')filter.customer=req.user._id;
 if(req.user.role==='workshop_owner'||req.user.role==='mechanic'){
   const w=req.user.workshop?._id || req.user.workshop;
   if(!w)return res.json([]);
   filter.workshop=w;
 }
 res.json(await Booking.find(filter).populate('customer','name phone').populate('vehicle').populate('workshop').sort({createdAt:-1}));
}));
router.post('/',allow('customer'),asyncHandler(async(req,res)=>{
 const {vehicle,workshop,serviceIds,requestedAt,complaint}=req.body;
 const v=await Vehicle.findOne({_id:vehicle,owner:req.user._id});
 const w=await Workshop.findOne({_id:workshop,isActive:true});
 if(!v||!w)return res.status(400).json({message:'Kendaraan atau bengkel tidak valid.'});
 const services=(w.services||[]).filter(s=>serviceIds?.includes(String(s._id))).map(s=>({name:s.name,price:s.price}));
 if(!services.length)return res.status(400).json({message:'Pilih minimal satu layanan dari bengkel.'});
 const date=new Date(requestedAt); if(Number.isNaN(date.getTime())||date<new Date())return res.status(400).json({message:'Tanggal booking tidak valid.'});
 const b=await Booking.create({customer:req.user._id,vehicle:v._id,workshop:w._id,services,requestedAt:date,complaint});
 res.status(201).json(b);
}));
router.patch('/:id/status',allow('workshop_owner','admin'),asyncHandler(async(req,res)=>{
 const b=await Booking.findById(req.params.id);
 if(!b)return res.status(404).json({message:'Booking tidak ditemukan.'});
 if(req.user.role==='workshop_owner'&&String(b.workshop)!==String(req.user.workshop?._id||req.user.workshop))return res.status(403).json({message:'Booking bukan milik bengkel Anda.'});
 const allowed=['confirmed','rejected','checked_in','queued','cancelled'];
 if(!allowed.includes(req.body.status))return res.status(400).json({message:'Status booking tidak diizinkan.'});
 if(!['pending','confirmed','checked_in','queued'].includes(b.status))return res.status(400).json({message:'Status booking sudah tidak dapat diubah.'});
 b.status=req.body.status; b.ownerNote=req.body.ownerNote||b.ownerNote; await b.save(); res.json(b);
}));
export default router;
