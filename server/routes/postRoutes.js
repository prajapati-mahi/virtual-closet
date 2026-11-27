import express from "express";
import Post from "../models/Post.js";
import Follow from "../models/Follow.js";
import { protect } from "../middleware/auth.js";
import { moderateContent } from "../services/moderationService.js";

const router = express.Router();

// POST /api/posts — create community post with AI moderation
router.post("/", protect, async (req, res) => {
  try {
    const { items, caption = "", styleNote = "", challengeId } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "A post needs at least one garment item" });
    }

    // AI Moderation check
    const moderation = await moderateContent({ text: `${caption} ${styleNote}` });
    if (!moderation.isApproved) {
      return res.status(400).json({
        message: `Post blocked by AI Safety Moderation: ${moderation.reason}`,
      });
    }

    const post = await Post.create({
      owner: req.user._id,
      items,
      caption,
      styleNote,
      challenge: challengeId || null,
    });

    await post.populate("owner", "name avatarUrl");
    res.status(201).json({
      ...post.toObject(),
      isLiked: false,
      likeCount: 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to create post", error: err.message });
  }
});

// GET /api/posts/feed — community posts
router.get("/feed", protect, async (req, res) => {
  try {
    const { filterType = "explore" } = req.query; // 'explore' or 'following'

    let query = {};
    if (filterType === "following") {
      const following = await Follow.find({ follower: req.user._id }).select("following");
      const followingIds = following.map((f) => f.following);
      followingIds.push(req.user._id);
      query = { owner: { $in: followingIds } };
    }

    const posts = await Post.find(query)
      .populate("owner", "name avatarUrl")
      .populate("comments.user", "name avatarUrl")
      .sort({ createdAt: -1 })
      .limit(50);

    const withLikeState = posts.map((p) => ({
      ...p.toObject(),
      isLiked: p.likes ? p.likes.some((id) => id.toString() === req.user._id.toString()) : false,
      likeCount: p.likes ? p.likes.length : 0,
    }));

    res.json(withLikeState);
  } catch (err) {
    res.status(500).json({ message: "Failed to load feed", error: err.message });
  }
});

// GET /api/posts/user/:userId
router.get("/user/:userId", protect, async (req, res) => {
  try {
    const posts = await Post.find({ owner: req.params.userId })
      .populate("owner", "name avatarUrl")
      .populate("comments.user", "name avatarUrl")
      .sort({ createdAt: -1 });

    const withLikeState = posts.map((p) => ({
      ...p.toObject(),
      isLiked: p.likes ? p.likes.some((id) => id.toString() === req.user._id.toString()) : false,
      likeCount: p.likes ? p.likes.length : 0,
    }));

    res.json(withLikeState);
  } catch (err) {
    res.status(500).json({ message: "Failed to load user posts", error: err.message });
  }
});

// POST /api/posts/:id/like
router.post("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (!post.likes) post.likes = [];
    const alreadyLiked = post.likes.some((id) => id.toString() === req.user._id.toString());

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ isLiked: !alreadyLiked, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle like", error: err.message });
  }
});

// POST /api/posts/:id/comments
router.post("/:id/comments", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({
      user: req.user._id,
      text: text.trim(),
      createdAt: new Date(),
    });

    await post.save();
    const updated = await Post.findById(post._id)
      .populate("owner", "name avatarUrl")
      .populate("comments.user", "name avatarUrl");

    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to add comment", error: err.message });
  }
});

// DELETE /api/posts/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, owner: req.user._id });
    if (!post) return res.status(404).json({ message: "Post not found or unauthorized" });

    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete post", error: err.message });
  }
});

export default router;