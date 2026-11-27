import mongoose from "mongoose";

const weatherCacheSchema = new mongoose.Schema(
  {
    city: { type: String, required: true, lowercase: true, trim: true, index: true },
    lat: { type: Number },
    lon: { type: Number },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    fetchedAt: { type: Date, default: Date.now, expires: 1800 }, // TTL 30 minutes
  },
  { timestamps: true }
);

export default mongoose.model("WeatherCache", weatherCacheSchema);
