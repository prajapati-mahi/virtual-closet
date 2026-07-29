import express from "express";
import Follow from "../models/Follow.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// POST /api/social/follow/:userId — toggles follow/unfollow
router.post("/follow/:userId", protect, async (req, res) => {
  try {
    const targetId = req.params.userId;

    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser) return res.status(404).json({ message: "User not found" });

    const existing = await Follow.findOne({ follower: req.user._id, following: targetId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ isFollowing: false });
    }

    await Follow.create({ follower: req.user._id, following: targetId });
    res.json({ isFollowing: true });
  } catch (err) {
    res.status(500).json({ message: "Follow action failed", error: err.message });
  }
});

// GET /api/social/profile/:userId — public profile info + relationship to the logged-in user
router.get("/profile/:userId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("name avatarUrl createdAt");
    if (!user) return res.status(404).json({ message: "User not found" });

    const [followerCount, followingCount, isFollowing] = await Promise.all([
      Follow.countDocuments({ following: user._id }),
      Follow.countDocuments({ follower: user._id }),
      Follow.exists({ follower: req.user._id, following: user._id }),
    ]);

    res.json({
      _id: user._id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      memberSince: user.createdAt,
      followerCount,
      followingCount,
      isFollowing: !!isFollowing,
      isSelf: user._id.toString() === req.user._id.toString(),
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load profile", error: err.message });
  }
});

// GET /api/social/followers/:userId
router.get("/followers/:userId", protect, async (req, res) => {
  const follows = await Follow.find({ following: req.params.userId }).populate("follower", "name avatarUrl");
  res.json(follows.map((f) => f.follower));
});

// GET /api/social/following/:userId
router.get("/following/:userId", protect, async (req, res) => {
  const follows = await Follow.find({ follower: req.params.userId }).populate("following", "name avatarUrl");
  res.json(follows.map((f) => f.following));
});

// GET /api/social/search?q=
router.get("/search", protect, async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) return res.json([]);

  const users = await User.find({
    name: { $regex: q, $options: "i" },
    _id: { $ne: req.user._id },
  })
    .select("name avatarUrl")
    .limit(20);

  res.json(users);
});

export default router;