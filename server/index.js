import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import closetRoutes from "./routes/closetRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import outfitRoutes from "./routes/outfitRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import socialRoutes from "./routes/socialRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import challengeRoutes from "./routes/challengeRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import measurementRoutes from "./routes/measurementRoutes.js";
import calendarRoutes from "./routes/calendarRoutes.js";
import tryOnRoutes from "./routes/tryOnRoutes.js";

import { apiLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

// Security and Logging Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5174",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }
      return callback(null, true); // Dev-friendly permissive CORS
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));
app.use("/api/", apiLimiter);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/closet", closetRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/outfits", outfitRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/try-on", tryOnRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "Virtual Closet AI Platform",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// Centralized Error Handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("MongoDB connected successfully");
      app.listen(PORT, () => console.log(`Virtual Closet Server running on port ${PORT}`));
    })
    .catch((err) => {
      console.error("MongoDB connection error:", err.message);
      // Don't kill process in dev mode to allow API mocking/testing if needed
      app.listen(PORT, () => console.log(`Virtual Closet Server running on port ${PORT} (DB Offline)`));
    });
}

export default app;