import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
const router=express.Router();

import {userController} from '../controller/user.js';
// import { verify } from 'jsonwebtoken';
const {logIn,logOut,register,forgetPassword,verifyOTP,setNewPassword,getDashboardSummary,updateProfile}=userController;

router.get('/dashboard/', authMiddleware.verifyToken, getDashboardSummary);

router.put('/profile/', authMiddleware.verifyToken, updateProfile);

router.post('/logIn/',logIn);

router.post('/logout/',logOut);

router.post('/register/',register);

router.post('/forgetPassword/',forgetPassword);

router.post('/verify_otp/',verifyOTP);
// 909113
router.put('/setNewPassword/',setNewPassword);
export default router;
