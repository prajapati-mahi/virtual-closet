import express from "express";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/auth.js";
import { checkWornReminders } from "../utils/notificationTriggers.js";

const router = express.Router();

// GET /api/notifications
router.get("/", protect, async (req, res) => {
  await checkWornReminders(req.user._id); // lazy check before returning the list

  const notifications = await Notification.find({ owner: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30);

  const unreadCount = await Notification.countDocuments({ owner: req.user._id, isRead: false });

  res.json({ notifications, unreadCount });
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", protect, async (req, res) => {
  const notif = await Notification.findOne({ _id: req.params.id, owner: req.user._id });
  if (!notif) return res.status(404).json({ message: "Notification not found" });

  notif.isRead = true;
  await notif.save();
  res.json(notif);
});

// PATCH /api/notifications/read-all
router.patch("/read-all", protect, async (req, res) => {
  await Notification.updateMany({ owner: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: "All marked read" });
});

export default router;