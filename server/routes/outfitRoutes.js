import express from "express";
import ClosetItem from "../models/ClosetItem.js";
import { protect } from "../middleware/auth.js";
import { generateOutfit } from "../utils/generateOutfit.js";
import { askClaude } from "../utils/anthropicClient.js";

const router = express.Router();

// POST /api/outfits/generate — { occasion, season, mood }
router.post("/generate", protect, async (req, res) => {
  try {
    const { occasion, season, mood } = req.body;

    const closetItems = await ClosetItem.find({ owner: req.user._id });
    const result = generateOutfit(closetItems, { occasion, season });

    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    const itemDescriptions = result.items
      .map((i) => `${i.color} ${i.name} (${i.category})`)
      .join(", ");

    const prompt = `In one encouraging sentence (under 35 words), explain why this outfit works well: ${itemDescriptions}. Context: for a ${occasion || "everyday"} occasion${mood ? `, ${mood} mood` : ""}. Be specific about the color pairing, not generic.`;

    let styleNote = "";
    try {
      styleNote = await askClaude(prompt, 100);
    } catch (err) {
      styleNote = "This combination pairs well based on color harmony."; // graceful fallback if the API call fails
    }

    res.json({ items: result.items, harmonyScore: result.harmonyScore, styleNote });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate outfit", error: err.message });
  }
});

// POST /api/outfits/chat — { message }
router.post("/chat", protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    const closetItems = await ClosetItem.find({ owner: req.user._id });
    const closetSummary = closetItems
      .map((i) => `${i.color} ${i.name} (${i.category}${i.occasion.length ? `, ${i.occasion.join("/")}` : ""})`)
      .join("; ");

    const prompt = `You are a friendly personal stylist. Here is the user's closet: ${closetSummary || "empty closet"}.

The user asks: "${message}"

Give a short, specific, practical answer (under 80 words) recommending actual items from their closet by name where possible. If their closet lacks something needed, say so briefly and suggest what to shop for.`;

    const reply = await askClaude(prompt, 250);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: "Chat failed", error: err.message });
  }
});

export default router;