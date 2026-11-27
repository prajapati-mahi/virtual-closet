import express from "express";
import { getLiveWeather } from "../utils/weatherClient.js";

const router = express.Router();

// GET /api/weather?city=London&lat=...&lon=...
router.get("/", async (req, res) => {
  try {
    const { city, lat, lon } = req.query;
    const weather = await getLiveWeather(
      city || "New York",
      lat ? Number(lat) : null,
      lon ? Number(lon) : null
    );
    res.json(weather);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch weather", error: err.message });
  }
});

export default router;