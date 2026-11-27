import express from "express";
import { generateVirtualTryOn } from "../services/virtualTryOnService.js";

const router = express.Router();

// POST /api/try-on/generate
router.post("/generate", async (req, res, next) => {
  try {
    const { personImage, garmentImage, garmentName, category, userMeasurements } = req.body;

    if (!personImage || !garmentImage) {
      return res.status(400).json({ message: "Both person photo and garment image are required for virtual try-on" });
    }

    const result = await generateVirtualTryOn({
      personImage,
      garmentImage,
      garmentName,
      category,
      userMeasurements,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
