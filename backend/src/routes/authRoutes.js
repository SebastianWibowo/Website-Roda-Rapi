import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
const router = Router();
const safeUser = u => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, workshop: u.workshop });
router.post('/register', asyncHandler(async (req,res) => {
  const { name,email,password,phone,role } = req.body;
  if (!name || !email || !password) return res.status(400).json({message:'Nama, email, dan password wajib diisi.'});
  if (password.length < 8) return res.status(400).json({message:'Password minimal 8 karakter.'});
  if (await User.findOne({email})) return res.status(409).json({message:'Email sudah terdaftar.'});
  // For development convenience only. Restrict privileged role registration before public deployment.
  const allowedRoles = ['customer','workshop_owner','mechanic'];
  const selectedRole = allowedRoles.includes(role) ? role : 'customer';
  const user = await User.create({name,email,password:await bcrypt.hash(password,12),phone,role:selectedRole});
  const token = jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
  res.status(201).json({token,user:safeUser(user)});
}));
router.post('/login', asyncHandler(async (req,res) => {
  const user = await User.findOne({email:req.body.email}).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password || '',user.password))) return res.status(401).json({message:'Email atau password salah.'});
  const token = jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
  res.json({token,user:safeUser(user)});
}));
router.get('/me',protect,(req,res)=>res.json({user:safeUser(req.user)}));
export default router;
