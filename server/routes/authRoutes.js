import express from "express";
import {
  signup,
  login,
  demoLogin,
  googleAuth,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  sendOtp,
  verifyOtp,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import User from "../models/User.js";

const router = express.Router();

router.post("/demo-login", demoLogin);
router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/google", googleAuth);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);
router.post("/send-otp", authLimiter, sendOtp);
router.post("/verify-otp", authLimiter, verifyOtp);

router.get("/me", protect, getProfile);
router.patch("/profile", protect, updateProfile);

// Admin-only user management
router.get("/admin/users", protect, adminOnly, async (req, res) => {
  const users = await User.find({}).select("-password -otpCode -resetPasswordToken").sort({ createdAt: -1 });
  res.json(users);
});

export default router;