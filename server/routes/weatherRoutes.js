import express from "express";
import { protect } from "../middleware/auth.js";
import { getWeather } from "../utils/weatherClient.js";
import { checkWeatherNotification } from "../utils/notificationTriggers.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ message: "lat and lon query params are required" });
    }

    const weather = await getWeather(lat, lon);
    await checkWeatherNotification(req.user._id, weather); // ← added
    res.json(weather);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch weather", error: err.message });
  }
});

export default router;