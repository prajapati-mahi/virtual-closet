import ClosetItem from "../models/ClosetItem.js";
import OutfitHistory from "../models/OutfitHistory.js";
import { generateFiveOutfits } from "../services/recommendationService.js";
import { getStylistReply } from "../utils/stylistRules.js";

/**
 * Generate 5 AI Outfit Recommendations with Detailed Multi-Score Ranking
 */
export async function generateOutfits(req, res) {
  try {
    const { occasion = "casual", season = "all", weather = { temp: 24, condition: "Clear" } } = req.body;

    const closetItems = await ClosetItem.find({ owner: req.user._id, isArchived: false });
    const result = generateFiveOutfits(closetItems, {
      occasion,
      season,
      weather,
      userPreferences: req.user.preferences,
    });

    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Failed to generate recommendations", error: err.message });
  }
}

/**
 * Save Outfit to History / Favorites
 */
export async function saveOutfit(req, res) {
  try {
    const { items, occasion, harmonyScore, weatherScore, occasionScore, styleNote } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: "Outfit items are required" });
    }

    const outfit = await OutfitHistory.create({
      user: req.user._id,
      items,
      occasion: occasion || "casual",
      harmonyScore: harmonyScore || 85,
      weatherScore: weatherScore || 90,
      occasionScore: occasionScore || 90,
      styleNote: styleNote || "",
    });

    const populated = await OutfitHistory.findById(outfit._id).populate("items");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to save outfit", error: err.message });
  }
}

/**
 * Get Saved Outfit History
 */
export async function getOutfitHistory(req, res) {
  try {
    const history = await OutfitHistory.find({ user: req.user._id })
      .populate("items")
      .sort({ wornAt: -1 })
      .limit(30);

    res.json(history);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch outfit history", error: err.message });
  }
}

/**
 * AI Personal Stylist Chat
 */
export async function chatStylist(req, res) {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    const closetItems = await ClosetItem.find({ owner: req.user._id });
    const reply = getStylistReply(message, closetItems);

    res.json({ reply, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ message: "Stylist chat failed", error: err.message });
  }
}
