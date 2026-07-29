import express from "express";
import crypto from "crypto";
import razorpay from "../config/razorpay.js";
import Cart from "../models/Cart.js";
import { protect } from "../middleware/auth.js";
import { createOrderFromCart } from "../utils/createOrderFromCart.js";

const router = express.Router();

// POST /api/payments/create-order — computes the amount server-side from the
// user's actual cart, never trusts a client-supplied amount
router.post("/create-order", protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ owner: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const subtotal = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(subtotal * 100), // Razorpay expects paise, not rupees
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not initiate payment", error: err.message });
  }
});

// POST /api/payments/verify — verifies the payment signature, then creates
// the real order only if verification passes
router.post("/verify", protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed — signature mismatch" });
    }

    const order = await createOrderFromCart(req.user._id, {
      paymentStatus: "paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: "Order creation failed after payment", error: err.message });
  }
});

export default router;