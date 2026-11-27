import request from "supertest";
import app from "../index.js";
import { predictSize } from "../services/sizeRecommendationService.js";
import { generateFiveOutfits } from "../services/recommendationService.js";
import { getHarmonyScore } from "../utils/colorHarmony.js";

describe("Virtual Closet AI Platform Test Suite", () => {
  describe("API Health & Public Endpoints", () => {
    it("GET /api/health returns 200 and healthy status", async () => {
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("healthy");
      expect(res.body.service).toBe("Virtual Closet AI Platform");
    });

    it("GET /api/weather returns current weather with dressing suggestions", async () => {
      const res = await request(app).get("/api/weather?city=Paris");
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("temp");
      expect(res.body).toHaveProperty("dressing");
      expect(res.body.dressing).toHaveProperty("layerAdvice");
      expect(res.body.dressing).toHaveProperty("fabricAdvice");
    });
  });

  describe("AI Size Prediction Service", () => {
    it("correctly estimates size M for standard proportions", () => {
      const measurements = {
        heightCm: 175,
        chestCircumferenceCm: 98,
        waistCircumferenceCm: 82,
        hipCircumferenceCm: 100,
      };

      const result = predictSize(measurements, { category: "top" }, "regular");
      expect(result.recommendedSize).toBe("M");
      expect(result.confidence).toBeGreaterThanOrEqual(80);
      expect(result.explanation).toContain("Size M");
    });

    it("adjusts recommended size for oversized preference", () => {
      const measurements = {
        heightCm: 180,
        chestCircumferenceCm: 104,
        waistCircumferenceCm: 88,
        hipCircumferenceCm: 106,
      };

      const result = predictSize(measurements, { category: "top" }, "oversized");
      expect(["L", "XL"]).toContain(result.recommendedSize);
      expect(result.fitType).toBe("Oversized Fit");
    });
  });

  describe("Color Harmony & Outfit Engine", () => {
    it("evaluates harmony score between beige and olive", () => {
      const score = getHarmonyScore("Beige", "Olive");
      expect(score).toBeGreaterThanOrEqual(70);
    });

    it("generates 5 curated outfit recommendations with reasoning", () => {
      const sampleCloset = [
        { _id: "1", name: "Beige Linen Shirt", category: "top", color: "Beige", fabric: "linen", occasion: ["casual"], isArchived: false },
        { _id: "2", name: "Olive Chinos", category: "bottom", color: "Olive", fabric: "cotton", occasion: ["casual"], isArchived: false },
        { _id: "3", name: "Black Silk Slip Dress", category: "dress", color: "Black", fabric: "silk", occasion: ["party"], isArchived: false },
        { _id: "4", name: "Structured Wool Blazer", category: "outerwear", color: "Navy", fabric: "wool", occasion: ["casual", "work"], isArchived: false },
        { _id: "5", name: "White Heavyweight Tee", category: "top", color: "White", fabric: "cotton", occasion: ["casual"], isArchived: false },
        { _id: "6", name: "Raw Indigo Jeans", category: "bottom", color: "Blue", fabric: "denim", occasion: ["casual"], isArchived: false },
        { _id: "7", name: "Leather Loafers", category: "footwear", color: "Brown", occasion: ["casual"], isArchived: false },
      ];

      const result = generateFiveOutfits(sampleCloset, {
        occasion: "casual",
        weather: { temp: 24, condition: "Sunny" },
      });

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations[0]).toHaveProperty("confidenceScore");
      expect(result.recommendations[0]).toHaveProperty("explanation");
      expect(result.recommendations[0].scores).toHaveProperty("colorScore");
    });
  });
});
