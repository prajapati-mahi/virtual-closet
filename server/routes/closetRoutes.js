import express from "express";
import ClothingItem from "../models/ClothingItem.js";
import { protect } from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

// GET /api/closet — all items belonging to the logged-in user
router.get("/", protect, async (req, res) => {
  const items = await ClothingItem.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
});

// POST /api/closet — upload a new item (multipart/form-data, field name "image")
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const { name, category, color } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }
    if (!name || !category) {
      return res.status(400).json({ message: "Name and category are required" });
    }

    const item = await ClothingItem.create({
      owner: req.user._id,
      name,
      category,
      color: color || "",
      imageUrl: req.file.path,
      imagePublicId: req.file.filename,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

// DELETE /api/closet/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const item = await ClothingItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Item not found" });

    await cloudinary.uploader.destroy(item.imagePublicId);
    await item.deleteOne();

    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

export default router;