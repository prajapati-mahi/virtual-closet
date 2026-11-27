import express from "express";
import {
  saveMeasurements,
  getLatestMeasurements,
  getProductSizeRecommendation,
} from "../controllers/measurementController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, saveMeasurements);
router.get("/latest", protect, getLatestMeasurements);
router.post("/size-recommendation", protect, getProductSizeRecommendation);

export default router;
