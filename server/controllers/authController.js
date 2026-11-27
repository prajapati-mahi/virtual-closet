import bcrypt from "bcryptjs";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import { sendOtpEmail, sendPasswordResetEmail } from "../utils/emailService.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function demoLogin(req, res) {
  try {
    const demoEmail = "demo@aura.fashion";
    let user = await User.findOne({ email: demoEmail });

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("demo123456", salt);
      user = await User.create({
        name: "Elena Rostova (Demo Stylist)",
        email: demoEmail,
        password: hashedPassword,
        gender: "female",
        heightCm: 172,
        weightKg: 58,
        preferences: {
          stylePreference: "minimalist",
          favoriteColors: ["#000000", "#F5F5DC", "#708090", "#008080"],
          preferredCategories: ["top", "bottom", "outerwear", "dress"],
        },
        sizes: {
          top: "M",
          bottom: "28",
          dress: "M",
          shoe: "38",
        },
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      gender: user.gender,
      preferences: user.preferences,
      sizes: user.sizes,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: "Demo login failed", error: err.message });
  }
}

export async function signup(req, res) {
  try {
    const { name, email, password, gender, heightCm, weightKg, stylePreference } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      gender: gender || "",
      heightCm: heightCm ? Number(heightCm) : null,
      weightKg: weightKg ? Number(weightKg) : null,
      preferences: {
        stylePreference: stylePreference || "casual",
        favoriteColors: [],
        preferredCategories: ["top", "bottom", "outerwear", "footwear"],
      },
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      gender: user.gender,
      preferences: user.preferences,
      sizes: user.sizes,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!user.password) {
      return res.status(400).json({
        message: "This account was created with Google Sign-In. Please click Sign in with Google.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      gender: user.gender,
      age: user.age,
      skinTone: user.skinTone,
      preferences: user.preferences,
      sizes: user.sizes,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
}

export async function googleAuth(req, res) {
  try {
    const { credential } = req.body;
    if (!credential) return res.status(400).json({ message: "Missing Google credential" });

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ googleId });

    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        user.googleId = googleId;
        if (!user.avatarUrl) user.avatarUrl = picture;
        await user.save();
      } else {
        user = await User.create({
          name,
          email,
          googleId,
          avatarUrl: picture,
          role: "customer",
        });
      }
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      gender: user.gender,
      skinTone: user.skinTone,
      preferences: user.preferences,
      sizes: user.sizes,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(401).json({ message: "Google authentication failed", error: err.message });
  }
}

export async function getProfile(req, res) {
  try {
    const user = await User.findById(req.user._id).select("-password -otpCode -resetPasswordToken");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch profile", error: err.message });
  }
}

export async function updateProfile(req, res) {
  try {
    const {
      name,
      heightCm,
      weightKg,
      gender,
      age,
      skinTone,
      sizes,
      preferences,
      avatarUrl,
    } = req.body;

    const user = req.user;

    if (name) user.name = name;
    if (heightCm !== undefined) user.heightCm = heightCm ? Number(heightCm) : null;
    if (weightKg !== undefined) user.weightKg = weightKg ? Number(weightKg) : null;
    if (gender !== undefined) user.gender = gender;
    if (age !== undefined) user.age = age ? Number(age) : null;
    if (skinTone !== undefined) user.skinTone = skinTone;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

    if (sizes) {
      user.sizes = {
        ...user.sizes,
        ...sizes,
      };
    }

    if (preferences) {
      user.preferences = {
        ...user.preferences,
        ...preferences,
      };
    }

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Profile update failed", error: err.message });
  }
}

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: "If an account exists, a reset instruction has been sent." });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour

    await user.save();
    await sendPasswordResetEmail(user.email, resetToken);

    res.json({ message: "Password reset link sent to your email." });
  } catch (err) {
    res.status(500).json({ message: "Failed to process forgot password", error: err.message });
  }
}

export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "Valid token and 6+ character password required" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: "Password reset successfully. You can now log in." });
  } catch (err) {
    res.status(500).json({ message: "Password reset failed", error: err.message });
  }
}

export async function sendOtp(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otpCode;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    await sendOtpEmail(user.email, otpCode);

    res.json({ message: "OTP sent successfully to " + email, devOtp: process.env.NODE_ENV !== "production" ? otpCode : undefined });
  } catch (err) {
    res.status(500).json({ message: "Failed to send OTP", error: err.message });
  }
}

export async function verifyOtp(req, res) {
  try {
    const { email, otpCode } = req.body;
    if (!email || !otpCode) return res.status(400).json({ message: "Email and OTP code are required" });

    const user = await User.findOne({
      email,
      otpCode,
      otpExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }

    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    res.json({
      message: "OTP verified successfully",
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "OTP verification failed", error: err.message });
  }
}
