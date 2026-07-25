import express from "express";
import Wishlist from "../models/Wishlist.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ owner: userId });
  if (!wishlist) wishlist = await Wishlist.create({ owner: userId, products: [] });
  return wishlist;
}

// GET /api/wishlist
router.get("/", protect, async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  await wishlist.populate("products");
  res.json(wishlist.products);
});

// POST /api/wishlist/:productId — toggles on/off
router.post("/:productId", protect, async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  const idx = wishlist.products.findIndex((p) => p.toString() === req.params.productId);

  if (idx > -1) {
    wishlist.products.splice(idx, 1); // already saved — remove it
  } else {
    wishlist.products.push(req.params.productId);
  }

  await wishlist.save();
  res.json({ isWishlisted: idx === -1 });
});

export default router;