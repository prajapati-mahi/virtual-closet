import ClosetItem from "../models/ClosetItem.js";
import { removeBackground } from "../utils/removeBackground.js";
import { uploadBufferToCloudinary } from "../utils/uploadBuffer.js";
import { extractImageAttributes } from "../services/aiPreprocessingService.js";

/**
 * Upload and AI Preprocess Clothing Photo
 */
export async function uploadClosetItem(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    const {
      name,
      category: manualCategory,
      color: manualColor,
      brand = "Custom",
      collectionName = "Main",
      price,
    } = req.body;

    // 1. Process image buffer & AI attribute extraction
    let processedBuffer = req.file.buffer;
    try {
      processedBuffer = await removeBackground(req.file.buffer);
    } catch (bgErr) {
      console.warn("Remove.bg fallback used raw buffer:", bgErr.message);
      processedBuffer = req.file.buffer;
    }

    // 2. AI Auto-detection
    const aiAttrs = await extractImageAttributes(processedBuffer, name || req.file.originalname);

    // 3. Upload to Cloudinary
    let uploadResult = {
      secure_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop",
      public_id: `closet_${Date.now()}`,
    };

    try {
      uploadResult = await uploadBufferToCloudinary(processedBuffer, "virtual-closet-wardrobe");
    } catch (cloudErr) {
      console.warn("Cloudinary upload fallback to data URI:", cloudErr.message);
      const b64 = processedBuffer.toString("base64");
      const mime = req.file.mimetype || "image/png";
      uploadResult.secure_url = `data:${mime};base64,${b64}`;
    }

    // 4. Save with auto-detected metadata + user overrides if provided
    const item = await ClosetItem.create({
      owner: req.user._id,
      source: "upload",
      name: name || `${aiAttrs.color} ${aiAttrs.category}`,
      category: manualCategory || aiAttrs.category,
      color: manualColor || aiAttrs.color,
      colorHex: aiAttrs.colorHex,
      fit: aiAttrs.fit,
      sleeveLength: aiAttrs.sleeveLength,
      fabric: aiAttrs.fabric,
      pattern: aiAttrs.pattern,
      season: aiAttrs.season,
      occasion: aiAttrs.occasion,
      imageUrl: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
      brand: brand || "Custom",
      collectionName: collectionName || "Main",
      price: price ? Number(price) : null,
      autoDetectedMetadata: aiAttrs.metadataJSON,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: "AI Closet upload failed", error: err.message });
  }
}

/**
 * Get Closet Items with Search, Filter, Sort, Collections, and Archive
 */
export async function getClosetItems(req, res) {
  try {
    const {
      category,
      color,
      season,
      occasion,
      favorite,
      archived,
      collectionName,
      search,
      sort,
    } = req.query;

    const filter = { owner: req.user._id };

    // Default to active unarchived items unless explicitly requested
    if (archived === "true") {
      filter.isArchived = true;
    } else if (archived === "all") {
      // return both
    } else {
      filter.isArchived = false;
    }

    if (category && category !== "all") filter.category = category;
    if (color && color !== "all") filter.color = new RegExp(color, "i");
    if (season && season !== "all") filter.season = season;
    if (occasion && occasion !== "all") filter.occasion = occasion;
    if (favorite === "true") filter.isFavorite = true;
    if (collectionName) filter.collectionName = collectionName;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { fabric: { $regex: search, $options: "i" } },
        { color: { $regex: search, $options: "i" } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === "recentlyWorn") sortOption = { lastWornAt: -1 };
    if (sort === "mostWorn") sortOption = { wornCount: -1 };
    if (sort === "leastWorn") sortOption = { wornCount: 1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };

    const items = await ClosetItem.find(filter).sort(sortOption);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch closet items", error: err.message });
  }
}

/**
 * Get Wardrobe Analytics & Visualizations
 */
export async function getClosetAnalytics(req, res) {
  try {
    const items = await ClosetItem.find({ owner: req.user._id });
    const totalItems = items.length;

    const activeItems = items.filter((i) => !i.isArchived);
    const archivedCount = items.filter((i) => i.isArchived).length;

    const wornItems = items.filter((i) => i.wornCount > 0);
    const utilizationPercent = totalItems > 0 ? Math.round((wornItems.length / totalItems) * 100) : 0;

    const mostWorn = [...items].sort((a, b) => b.wornCount - a.wornCount).slice(0, 6);
    const neverWorn = items.filter((i) => i.wornCount === 0);

    // Color distribution
    const colorMap = {};
    items.forEach((i) => {
      const col = i.color || "Other";
      colorMap[col] = (colorMap[col] || 0) + 1;
    });
    const colorDistribution = Object.entries(colorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Category breakdown
    const categoryMap = {};
    items.forEach((i) => {
      categoryMap[i.category] = (categoryMap[i.category] || 0) + 1;
    });
    const categoryDistribution = Object.entries(categoryMap).map(([name, value]) => ({
      name: name.toUpperCase(),
      value,
    }));

    // Seasonal Distribution
    const seasonMap = { spring: 0, summer: 0, fall: 0, winter: 0, all: 0 };
    items.forEach((i) => {
      if (Array.isArray(i.season)) {
        i.season.forEach((s) => {
          if (seasonMap[s] !== undefined) seasonMap[s]++;
        });
      }
    });
    const seasonalDistribution = Object.entries(seasonMap).map(([season, count]) => ({
      season: season.charAt(0).toUpperCase() + season.slice(1),
      count,
    }));

    // Cost Per Wear
    const costPerWearList = items
      .filter((i) => i.price != null && i.price > 0)
      .map((i) => ({
        id: i._id,
        name: i.name,
        price: i.price,
        wornCount: i.wornCount,
        costPerWear: Math.round((i.price / (i.wornCount || 1)) * 100) / 100,
      }))
      .sort((a, b) => b.costPerWear - a.costPerWear);

    const totalEstimatedValue = items.reduce((sum, item) => sum + (item.price || 0), 0);

    res.json({
      totalItems,
      activeCount: activeItems.length,
      archivedCount,
      utilizationPercent,
      mostWorn,
      neverWornCount: neverWorn.length,
      neverWornItems: neverWorn.slice(0, 10),
      colorDistribution,
      categoryDistribution,
      seasonalDistribution,
      costPerWearList,
      totalEstimatedValue,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute analytics", error: err.message });
  }
}

export async function toggleFavorite(req, res) {
  try {
    const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.isFavorite = !item.isFavorite;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle favorite", error: err.message });
  }
}

export async function toggleArchive(req, res) {
  try {
    const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.isArchived = !item.isArchived;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle archive", error: err.message });
  }
}

export async function logWorn(req, res) {
  try {
    const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.wornCount += 1;
    item.lastWornAt = new Date();
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Failed to log wear", error: err.message });
  }
}

export async function updateClosetItem(req, res) {
  try {
    const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Item not found" });

    const fields = [
      "name",
      "category",
      "color",
      "fit",
      "sleeveLength",
      "fabric",
      "pattern",
      "season",
      "occasion",
      "brand",
      "collectionName",
      "price",
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) item[field] = req.body[field];
    });

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Failed to update item", error: err.message });
  }
}

export async function deleteClosetItem(req, res) {
  try {
    const item = await ClosetItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Item not found" });

    await item.deleteOne();
    res.json({ message: "Item removed from closet" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete item", error: err.message });
  }
}
