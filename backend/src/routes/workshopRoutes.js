import { Router } from 'express';
import Workshop from '../models/Workshop.js';
import { protect,allow } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
const router=Router();
router.get('/',asyncHandler(async(req,res)=>{
 const filter={isActive:true};
 if(req.query.search)filter.name={$regex:req.query.search,$options:'i'};
 res.json(await Workshop.find(filter).populate('owner','name').sort({verified:-1,name:1}));
}));
router.get('/mine',protect,allow('workshop_owner','admin'),asyncHandler(async(req,res)=>{
 res.json(await Workshop.find(req.user.role==='admin'?{}:{owner:req.user._id}).populate('owner','name'));
}));
router.post('/',protect,allow('workshop_owner'),asyncHandler(async(req,res)=>{
 if(!req.body.name||!req.body.address)return res.status(400).json({message:'Nama dan alamat bengkel wajib diisi.'});
 const w=await Workshop.create({...req.body,owner:req.user._id,verified:false});
 await req.user.updateOne({workshop:w._id});
 res.status(201).json(w);
}));
router.put('/:id',protect,allow('workshop_owner','admin'),asyncHandler(async(req,res)=>{
 const filter=req.user.role==='admin'?{_id:req.params.id}:{_id:req.params.id,owner:req.user._id};
 const data={...req.body}; if(req.user.role!=='admin')delete data.verified;
 const w=await Workshop.findOneAndUpdate(filter,data,{new:true,runValidators:true});
 if(!w)return res.status(404).json({message:'Bengkel tidak ditemukan.'}); res.json(w);
}));
export default router;
