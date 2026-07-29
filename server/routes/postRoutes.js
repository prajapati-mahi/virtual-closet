import express from "express";
import Post from "../models/Post.js";
import Follow from "../models/Follow.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// POST /api/posts — { items: [{name, imageUrl, category}], caption, styleNote }
router.post("/", protect, async (req, res) => {
  try {
    const { items, caption, styleNote } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "A post needs at least one item" });
    }

    const post = await Post.create({
      owner: req.user._id,
      items,
      caption: caption || "",
      styleNote: styleNote || "",
    });

    await post.populate("owner", "name avatarUrl");
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: "Failed to create post", error: err.message });
  }
});

// GET /api/posts/feed — posts from people you follow, plus your own, newest first
router.get("/feed", protect, async (req, res) => {
  try {
    const following = await Follow.find({ follower: req.user._id }).select("following");
    const followingIds = following.map((f) => f.following);
    followingIds.push(req.user._id); // include your own posts in your feed

    const posts = await Post.find({ owner: { $in: followingIds } })
      .populate("owner", "name avatarUrl")
      .sort({ createdAt: -1 })
      .limit(50);

    // Attach whether the current user has liked each post — cheaper to compute
    // here than to make the frontend guess from a raw likes array each time.
    const withLikeState = posts.map((p) => ({
      ...p.toObject(),
      isLiked: p.likes.some((id) => id.toString() === req.user._id.toString()),
      likeCount: p.likes.length,
    }));

    res.json(withLikeState);
  } catch (err) {
    res.status(500).json({ message: "Failed to load feed", error: err.message });
  }
});

// GET /api/posts/user/:userId — all posts by a specific user
router.get("/user/:userId", protect, async (req, res) => {
  const posts = await Post.find({ owner: req.params.userId })
    .populate("owner", "name avatarUrl")
    .sort({ createdAt: -1 });

  const withLikeState = posts.map((p) => ({
    ...p.toObject(),
    isLiked: p.likes.some((id) => id.toString() === req.user._id.toString()),
    likeCount: p.likes.length,
  }));

  res.json(withLikeState);
});

// POST /api/posts/:id/like — toggle
router.post("/:id/like", protect, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  const alreadyLiked = post.likes.some((id) => id.toString() === req.user._id.toString());

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
  } else {
    post.likes.push(req.user._id);
  }

  await post.save();
  res.json({ isLiked: !alreadyLiked, likeCount: post.likes.length });
});

router.post("/", protect, async (req, res) => {
  try {
    const { items, caption, styleNote, challengeId } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "A post needs at least one item" });
    }

    const post = await Post.create({
      owner: req.user._id,
      items,
      caption: caption || "",
      styleNote: styleNote || "",
      challenge: challengeId || null,
    });

    await post.populate("owner", "name avatarUrl");
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: "Failed to create post", error: err.message });
  }
});

// DELETE /api/posts/:id — only the owner can delete
router.delete("/:id", protect, async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, owner: req.user._id });
  if (!post) return res.status(404).json({ message: "Post not found or not yours" });

  await post.deleteOne();
  res.json({ message: "Post deleted" });
});

export default router;