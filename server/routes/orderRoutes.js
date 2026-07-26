import express from "express";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import ClosetItem from "../models/ClosetItem.js";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";

// right after `const order = await Order.create(...)`:


const router = express.Router();

// POST /api/orders — creates an order from the current cart, empties the cart,
// auto-adds purchased items to My Closet, and creates a notification
router.post("/", protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ owner: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const items = cart.items.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      price: i.product.price,
      size: i.size,
      quantity: i.quantity,
    }));

    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({ owner: req.user._id, items, total });

    await Notification.create({
  owner: req.user._id,
  type: "order",
  message: `Order placed! ${items.length} item(s), total ₹${total}.`,
  link: `/order-confirmation/${order._id}`,
});

    // Auto-add purchased items to the user's personal closet
    const closetEntries = cart.items.map((i) => ({
      owner: req.user._id,
      source: "purchase",
      product: i.product._id,
      name: i.product.name,
      category: i.product.category,
      color: i.product.color || "unknown",
      price: i.product.price,
      imageUrl: i.product.imageUrl,
      imagePublicId: i.product.imagePublicId,
    }));
    await ClosetItem.insertMany(closetEntries);

    // Notify the user
    await Notification.create({
      owner: req.user._id,
      type: "order",
      message: `Order placed! ${items.length} item(s), total ₹${total}.`,
      link: `/order-confirmation/${order._id}`,
    });

    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: "Checkout failed", error: err.message });
  }
});

// GET /api/orders/admin/all — every order, across all users (admin only)
// Must come BEFORE the /:id route below, or Express will try to match
// "admin" as an :id param and never reach this handler.
router.get("/admin/all", protect, adminOnly, async (req, res) => {
  const orders = await Order.find({}).populate("owner", "name email").sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders — order history for the logged-in user
router.get("/", protect, async (req, res) => {
  const orders = await Order.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders/:id
router.get("/:id", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, owner: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

export default router;