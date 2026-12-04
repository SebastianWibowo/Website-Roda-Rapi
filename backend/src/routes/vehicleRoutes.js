import { Router } from 'express';
import Vehicle from '../models/Vehicle.js';
import { protect,allow } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
const router=Router(); router.use(protect,allow('customer','admin'));
router.get('/',asyncHandler(async(req,res)=>res.json(await Vehicle.find(req.user.role==='admin'?{}:{owner:req.user._id}).sort({createdAt:-1}))));
router.post('/',asyncHandler(async(req,res)=>{
 const {plateNumber,brand,model,year,vehicleType,odometer,notes}=req.body;
 if(!plateNumber||!brand||!model)return res.status(400).json({message:'Nomor polisi, merek, dan model wajib diisi.'});
 res.status(201).json(await Vehicle.create({owner:req.user._id,plateNumber,brand,model,year,vehicleType,odometer,notes}));
}));
router.put('/:id',asyncHandler(async(req,res)=>{
 const v=await Vehicle.findOneAndUpdate({_id:req.params.id,owner:req.user._id},req.body,{new:true,runValidators:true});
 if(!v)return res.status(404).json({message:'Kendaraan tidak ditemukan.'}); res.json(v);
}));
router.delete('/:id',asyncHandler(async(req,res)=>{
 const v=await Vehicle.findOneAndDelete({_id:req.params.id,owner:req.user._id});
 if(!v)return res.status(404).json({message:'Kendaraan tidak ditemukan.'}); res.json({message:'Kendaraan dihapus.'});
}));
export default router;
