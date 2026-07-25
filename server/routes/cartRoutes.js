import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ owner: userId });
  if (!cart) cart = await Cart.create({ owner: userId, items: [] });
  return cart;
}

// GET /api/cart — returns cart with populated product details + computed subtotal
router.get("/", protect, async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await cart.populate("items.product");

  const subtotal = cart.items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );

  res.json({ items: cart.items, subtotal });
});

// POST /api/cart — { productId, size, quantity }
router.post("/", protect, async (req, res) => {
  try {
    const { productId, size, quantity = 1 } = req.body;

    if (!productId || !size) {
      return res.status(400).json({ message: "productId and size are required" });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find(
      (i) => i.product.toString() === productId && i.size === size
    );

    if (existing) {
      existing.quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, size, quantity: Number(quantity) });
    }

    await cart.save();
    await cart.populate("items.product");
    res.status(201).json({ items: cart.items });
  } catch (err) {
    res.status(500).json({ message: "Failed to add to cart", error: err.message });
  }
});

// PATCH /api/cart/:productId — { size, quantity }
router.patch("/:productId", protect, async (req, res) => {
  const { size, quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);

  const item = cart.items.find(
    (i) => i.product.toString() === req.params.productId && i.size === size
  );
  if (!item) return res.status(404).json({ message: "Item not in cart" });

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i !== item);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  await cart.populate("items.product");
  res.json({ items: cart.items });
});

// DELETE /api/cart/:productId?size=M
router.delete("/:productId", protect, async (req, res) => {
  const { size } = req.query;
  const cart = await getOrCreateCart(req.user._id);

  cart.items = cart.items.filter(
    (i) => !(i.product.toString() === req.params.productId && i.size === size)
  );

  await cart.save();
  await cart.populate("items.product");
  res.json({ items: cart.items });
});

export default router;