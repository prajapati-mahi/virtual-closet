import express from "express";
import {
  uploadClosetItem,
  getClosetItems,
  getClosetAnalytics,
  toggleFavorite,
  toggleArchive,
  logWorn,
  updateClosetItem,
  deleteClosetItem,
} from "../controllers/closetController.js";
import { protect } from "../middleware/auth.js";
import memoryUpload from "../middleware/memoryUpload.js";

const router = express.Router();

router.get("/analytics", protect, getClosetAnalytics);
router.get("/", protect, getClosetItems);
router.post("/upload", protect, memoryUpload.single("image"), uploadClosetItem);
router.patch("/:id/favorite", protect, toggleFavorite);
router.patch("/:id/archive", protect, toggleArchive);
router.patch("/:id/worn", protect, logWorn);
router.patch("/:id", protect, updateClosetItem);
router.delete("/:id", protect, deleteClosetItem);

export default router;