import dotenv from 'dotenv'; dotenv.config();
import mongoose from 'mongoose'; import bcrypt from 'bcryptjs'; import User from '../src/models/User.js';
await mongoose.connect(process.env.MONGO_URI);
const email='admin@rodarapi.local';
let u=await User.findOne({email});
if(!u) u=await User.create({name:'RodaRapi Admin',email,password:await bcrypt.hash('Admin123!',12),role:'admin'});
console.log(`Admin ready: ${u.email}. Change the password before deployment.`);
await mongoose.disconnect();
