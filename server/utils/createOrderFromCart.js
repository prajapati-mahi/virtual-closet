import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import ClosetItem from "../models/ClosetItem.js";
import Notification from "../models/Notification.js";

export async function createOrderFromCart(userId, paymentInfo = {}) {
  const cart = await Cart.findOne({ owner: userId }).populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const items = cart.items.map((i) => ({
    product: i.product._id,
    name: i.product.name,
    price: i.product.price,
    size: i.size,
    quantity: i.quantity,
  }));

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const order = await Order.create({
    owner: userId,
    items,
    total,
    paymentStatus: paymentInfo.paymentStatus || "pending",
    razorpayOrderId: paymentInfo.razorpayOrderId || "",
    razorpayPaymentId: paymentInfo.razorpayPaymentId || "",
  });

  const closetEntries = cart.items.map((i) => ({
    owner: userId,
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

  await Notification.create({
    owner: userId,
    type: "order",
    message: `Order placed! ${items.length} item(s), total ₹${total}.`,
    link: `/order-confirmation/${order._id}`,
  });

  cart.items = [];
  await cart.save();

  return order;
}