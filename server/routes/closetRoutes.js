import express from "express";
import ClosetItem from "../models/ClosetItem.js";
import { protect } from "../middleware/auth.js";
import memoryUpload from "../middleware/memoryUpload.js";
import { removeBackground } from "../utils/removeBackground.js";
import { detectDominantColor } from "../utils/detectColor.js";
import { uploadBufferToCloudinary } from "../utils/uploadBuffer.js";

const router = express.Router();

// GET /api/closet/analytics
router.get("/analytics", protect, async (req, res) => {
  try {
    const items = await ClosetItem.find({ owner: req.user._id });
    const totalItems = items.length;

    const wornItems = items.filter((i) => i.wornCount > 0);
    const utilizationPercent = totalItems > 0 ? Math.round((wornItems.length / totalItems) * 100) : 0;

    const mostWorn = [...items].sort((a, b) => b.wornCount - a.wornCount).slice(0, 5);
    const neverWorn = items.filter((i) => i.wornCount === 0);

    const colorMap = {};
    items.forEach((i) => {
      colorMap[i.color] = (colorMap[i.color] || 0) + 1;
    });
    const colorDistribution = Object.entries(colorMap)
      .map(([color, count]) => ({ color, count }))
      .sort((a, b) => b.count - a.count);

    const costPerWearList = items
      .filter((i) => i.price != null)
      .map((i) => ({
        id: i._id,
        name: i.name,
        price: i.price,
        wornCount: i.wornCount,
        costPerWear: Math.round((i.price / (i.wornCount || 1)) * 100) / 100,
      }))
      .sort((a, b) => b.costPerWear - a.costPerWear); // worst value-for-money first

    res.json({
      totalItems,
      utilizationPercent,
      mostWorn,
      neverWornCount: neverWorn.length,
      neverWornItems: neverWorn.slice(0, 10),
      colorDistribution,
      costPerWearList,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute analytics", error: err.message });
  }
});

// GET /api/closet?category=&color=&season=&occasion=&favorite=true&sort=recentlyWorn
router.get("/", protect, async (req, res) => {
  const { category, color, season, occasion, favorite, sort } = req.query;

  const filter = { owner: req.user._id };
  if (category) filter.category = category;
  if (color) filter.color = color;
  if (season) filter.season = season;
  if (occasion) filter.occasion = occasion;
  if (favorite === "true") filter.isFavorite = true;

  let sortOption = { createdAt: -1 };
  if (sort === "recentlyWorn") sortOption = { lastWornAt: -1 };
  if (sort === "mostWorn") sortOption = { wornCount: -1 };

  const items = await ClosetItem.find(filter).sort(sortOption);
  res.json(items);
});

// POST /api/closet/upload — multipart: image, name, category, season[], occasion[]
router.post("/upload", protect, memoryUpload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Image is required" });

    const { name, category } = req.body;
    if (!name || !category) {
      return res.status(400).json({ message: "Name and category are required" });
    }

    // req.body.season / occasion arrive as either a string or an array
    // depending on how many values were sent — normalize to an array.
    const season = [].concat(req.body.season || []);
    const occasion = [].concat(req.body.occasion || []);

    const processedBuffer = await removeBackground(req.file.buffer);
    const color = await detectDominantColor(processedBuffer);
    const uploadResult = await uploadBufferToCloudinary(processedBuffer, "virtual-closet-wardrobe");

    const item = await ClosetItem.create({
      owner: req.user._id,
      source: "upload",
      name,
      category,
      color,
      season,
      occasion,
      imageUrl: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
});

// PATCH /api/closet/:id/favorite
router.patch("/:id/favorite", protect, async (req, res) => {
  const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
  if (!item) return res.status(404).json({ message: "Item not found" });

  item.isFavorite = !item.isFavorite;
  await item.save();
  res.json(item);
});

// PATCH /api/closet/:id/worn — logs that the item was worn today
router.patch("/:id/worn", protect, async (req, res) => {
  const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
  if (!item) return res.status(404).json({ message: "Item not found" });

  item.wornCount += 1;
  item.lastWornAt = new Date();
  await item.save();
  res.json(item);
});

// PATCH /api/closet/:id — update tags (season/occasion)
router.patch("/:id", protect, async (req, res) => {
  const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
  if (!item) return res.status(404).json({ message: "Item not found" });

  if (req.body.season) item.season = req.body.season;
  if (req.body.occasion) item.occasion = req.body.occasion;
  await item.save();
  res.json(item);
});

// DELETE /api/closet/:id
router.delete("/:id", protect, async (req, res) => {
  const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
  if (!item) return res.status(404).json({ message: "Item not found" });

  await item.deleteOne();
  res.json({ message: "Removed" });
});

export default router;