import express from "express";
import Order from "../models/Order.js";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";
import { createOrderFromCart } from "../utils/createOrderFromCart.js";

const router = express.Router();

// POST /api/orders — kept for direct/manual order creation (e.g. testing);
// the real checkout flow goes through /api/payments/verify instead
router.post("/", protect, async (req, res) => {
  try {
    const order = await createOrderFromCart(req.user._id);
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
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