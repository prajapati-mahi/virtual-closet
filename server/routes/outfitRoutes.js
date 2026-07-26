import express from "express";
import ClosetItem from "../models/ClosetItem.js";
import { protect } from "../middleware/auth.js";
import { generateOutfit } from "../utils/generateOutfit.js";
import { generateStyleNote } from "../utils/styleNoteGenerator.js";
import { getStylistReply } from "../utils/stylistRules.js";

const router = express.Router();

router.post("/generate", protect, async (req, res) => {
  try {
    const { occasion, season, mood } = req.body;
    const closetItems = await ClosetItem.find({ owner: req.user._id });
    const result = generateOutfit(closetItems, { occasion, season });

    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    const styleNote = generateStyleNote({ items: result.items, harmonyScore: result.harmonyScore, occasion, mood });
    res.json({ items: result.items, harmonyScore: result.harmonyScore, styleNote });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate outfit", error: err.message });
  }
});

router.post("/chat", protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    const closetItems = await ClosetItem.find({ owner: req.user._id });
    const reply = getStylistReply(message, closetItems);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: "Chat failed", error: err.message });
  }
});

export default router;