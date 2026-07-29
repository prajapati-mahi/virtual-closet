import express from "express";
import Challenge from "../models/Challenge.js";
import Post from "../models/Post.js";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";

const router = express.Router();

// GET /api/challenges — all challenges, newest first, with entry counts
router.get("/", protect, async (req, res) => {
  const challenges = await Challenge.find({}).sort({ createdAt: -1 });

  const withCounts = await Promise.all(
    challenges.map(async (c) => {
      const entryCount = await Post.countDocuments({ challenge: c._id });
      return { ...c.toObject(), entryCount };
    })
  );

  res.json(withCounts);
});

// POST /api/challenges — admin only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, theme, endsAt } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    const challenge = await Challenge.create({
      title,
      description: description || "",
      theme: theme || "",
      endsAt: endsAt || null,
      createdBy: req.user._id,
    });

    res.status(201).json(challenge);
  } catch (err) {
    res.status(500).json({ message: "Failed to create challenge", error: err.message });
  }
});

// GET /api/challenges/:id — challenge details + entries, sorted by likes (most-liked first)
router.get("/:id", protect, async (req, res) => {
  const challenge = await Challenge.findById(req.params.id);
  if (!challenge) return res.status(404).json({ message: "Challenge not found" });

  const entries = await Post.find({ challenge: req.params.id })
    .populate("owner", "name avatarUrl")
    .sort({ createdAt: -1 });

  // Sort by like count (descending), ties broken by newest — gives a
  // leaderboard feel without needing a separate ranking system.
  const ranked = entries
    .map((p) => ({
      ...p.toObject(),
      isLiked: p.likes.some((id) => id.toString() === req.user._id.toString()),
      likeCount: p.likes.length,
    }))
    .sort((a, b) => b.likeCount - a.likeCount || new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ challenge, entries: ranked });
});

// DELETE /api/challenges/:id — admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  const challenge = await Challenge.findById(req.params.id);
  if (!challenge) return res.status(404).json({ message: "Challenge not found" });

  await challenge.deleteOne();
  res.json({ message: "Challenge deleted" });
});

export default router;