import { getHarmonyScore } from "../utils/colorHarmony.js";

/**
 * AI Outfit Recommendation Engine
 * Generates 5 curated outfit recommendations by analyzing:
 * - User wardrobe inventory
 * - Weather context (temp, precipitation, season)
 * - Target Occasion (casual, work, party, formal, gym, travel, streetwear)
 * - Color Harmony (monochromatic, complementary, analogous, neutral)
 * - Wear Recency (penalizes recently worn pieces to encourage wardrobe rotation)
 * - User Style Preferences
 */

// Stylist reasoning generator
function generateStylistExplanation(items, { occasion, weather, harmonyScore, weatherScore }) {
  const top = items.find((i) => i.category === "top" || i.category === "dress");
  const bottom = items.find((i) => i.category === "bottom");
  const outer = items.find((i) => i.category === "outerwear");
  const footwear = items.find((i) => i.category === "footwear");

  const topColor = top?.color || "neutral";
  const bottomColor = bottom?.color || "classic";
  const temp = weather?.temp != null ? `${Math.round(weather.temp)}°C` : "pleasant weather";

  const reasons = [];

  if (top && bottom) {
    reasons.push(
      `The ${topColor.toLowerCase()} ${top.name} pairs effortlessly with ${bottomColor.toLowerCase()} ${bottom.name}`
    );
  } else if (top) {
    reasons.push(`The ${topColor.toLowerCase()} ${top.name} sets an elegant focal point`);
  }

  if (outer) {
    reasons.push(`layered with the ${outer.name} for structured depth`);
  }

  if (weather?.temp != null) {
    if (weather.temp > 24) {
      reasons.push(`ideal for warm ${temp} outdoor conditions`);
    } else if (weather.temp < 15) {
      reasons.push(`providing cozy comfort in ${temp} cool breeze`);
    } else {
      reasons.push(`optimally suited for current ${temp} atmosphere`);
    }
  }

  if (occasion) {
    reasons.push(`tailored precisely for your ${occasion} plans.`);
  }

  return reasons.join(", ") + ".";
}

export function generateFiveOutfits(closetItems, options = {}) {
  const {
    occasion = "casual",
    season = "all",
    weather = { temp: 24, condition: "Clear" },
    userPreferences = {},
  } = options;

  if (!closetItems || closetItems.length === 0) {
    return {
      error: "No clothes in wardrobe. Add items to generate recommendations.",
      recommendations: [],
    };
  }

  // Group active items by category (exclude archived)
  const activeItems = closetItems.filter((item) => !item.isArchived);
  const tops = activeItems.filter((i) => i.category === "top" || i.category === "dress");
  const bottoms = activeItems.filter((i) => i.category === "bottom");
  const outerwears = activeItems.filter((i) => i.category === "outerwear");
  const footwears = activeItems.filter((i) => i.category === "footwear");
  const accessories = activeItems.filter((i) => i.category === "accessory");

  if (tops.length === 0) {
    return {
      error: "You need at least one top or dress in your closet to generate outfits.",
      recommendations: [],
    };
  }

  const generatedCombos = [];

  // Iterate to build distinct candidate outfits
  for (const top of tops) {
    const isDress = top.category === "dress";
    const candidateBottoms = isDress ? [null] : bottoms.length > 0 ? bottoms : [null];

    for (const bottom of candidateBottoms) {
      // Pick optional outerwear based on temperature
      const needsLayer = weather?.temp != null ? weather.temp < 20 : false;
      const candidateOuters = needsLayer && outerwears.length > 0 ? [outerwears[0], null] : [null, ...outerwears.slice(0, 1)];

      for (const outer of candidateOuters) {
        const footwear = footwears.length > 0 ? footwears[Math.floor(Math.random() * footwears.length)] : null;
        const accessory = accessories.length > 0 ? accessories[Math.floor(Math.random() * accessories.length)] : null;

        const outfitItems = [top, bottom, outer, footwear, accessory].filter(Boolean);

        // 1. Color Harmony Score (0-100)
        let colorScore = 80;
        if (top && bottom) {
          colorScore = getHarmonyScore(top.color, bottom.color);
        } else if (top && outer) {
          colorScore = getHarmonyScore(top.color, outer.color);
        }

        // 2. Weather Score (0-100)
        let weatherScore = 85;
        if (weather?.temp != null) {
          if (weather.temp > 25 && outer) weatherScore -= 20; // too hot for jacket
          if (weather.temp < 15 && !outer) weatherScore -= 25; // too cold without jacket
          if (top.fabric === "wool" && weather.temp > 24) weatherScore -= 15;
          if (top.fabric === "linen" && weather.temp > 22) weatherScore += 10;
        }
        weatherScore = Math.min(100, Math.max(40, weatherScore));

        // 3. Occasion Score (0-100)
        let occasionScore = 85;
        const matchesOccasion = outfitItems.some(
          (i) => i.occasion && (i.occasion.includes(occasion) || i.occasion.includes("all"))
        );
        if (matchesOccasion) occasionScore += 10;
        occasionScore = Math.min(100, Math.max(50, occasionScore));

        // 4. Wear Frequency & Recency Adjustment
        let recencyScore = 90;
        for (const item of outfitItems) {
          if (item.wornCount > 10) recencyScore -= 5;
          if (item.lastWornAt) {
            const daysSince = (Date.now() - new Date(item.lastWornAt).getTime()) / (1000 * 3600 * 24);
            if (daysSince < 2) recencyScore -= 15; // worn in last 48 hours
          }
        }
        recencyScore = Math.min(100, Math.max(40, recencyScore));

        // Overall Confidence Score (Weighted Composite)
        const confidenceScore = Math.round(
          colorScore * 0.35 + weatherScore * 0.25 + occasionScore * 0.25 + recencyScore * 0.15
        );

        const explanation = generateStylistExplanation(outfitItems, {
          occasion,
          weather,
          harmonyScore: colorScore,
          weatherScore,
        });

        // Derive mood tag
        let mood = "Effortless Chic";
        if (occasion === "formal" || occasion === "work") mood = "Polished Professional";
        if (occasion === "party") mood = "Night Glamour";
        if (occasion === "gym") mood = "Athletic Energy";
        if (confidenceScore > 90) mood = "High Fashion Curated";

        generatedCombos.push({
          id: `${top._id}-${bottom?._id || "none"}-${outer?._id || "none"}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          items: outfitItems,
          mood,
          confidenceScore,
          scores: {
            colorScore,
            weatherScore,
            occasionScore,
            harmonyScore: colorScore,
          },
          explanation,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  // Deduplicate and rank top 5
  const sorted = generatedCombos.sort((a, b) => b.confidenceScore - a.confidenceScore);
  
  // Select 5 diverse high-scoring outfits
  const topOutfits = [];
  const seenTopIds = new Set();

  for (const combo of sorted) {
    const mainTopId = combo.items[0]?._id?.toString();
    if (!seenTopIds.has(mainTopId) || topOutfits.length < 5) {
      topOutfits.push(combo);
      seenTopIds.add(mainTopId);
    }
    if (topOutfits.length === 5) break;
  }

  // If fewer than 5 unique tops, backfill from remaining
  if (topOutfits.length < 5 && sorted.length > 0) {
    for (const combo of sorted) {
      if (!topOutfits.includes(combo)) {
        topOutfits.push(combo);
      }
      if (topOutfits.length === 5) break;
    }
  }

  return {
    recommendations: topOutfits,
    weatherSnapshot: weather,
    occasion,
    count: topOutfits.length,
  };
}
