import express from "express";
import {
  generateOutfits,
  saveOutfit,
  getOutfitHistory,
  chatStylist,
} from "../controllers/outfitController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/generate", protect, generateOutfits);
router.post("/save", protect, saveOutfit);
router.get("/history", protect, getOutfitHistory);
router.post("/chat", protect, chatStylist);

export default router;