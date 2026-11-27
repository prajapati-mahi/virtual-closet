import sharp from "sharp";

/**
 * AI Preprocessing Service
 * Analyzes image buffer and metadata to extract rich fashion attributes:
 * - Dominant Color (Hex, Name, Hue)
 * - Clothing Category (top, bottom, outerwear, footwear, accessory, dress)
 * - Sleeve Length (short, long, sleeveless, three-quarter)
 * - Fabric Type (cotton, denim, silk, wool, linen, leather, etc.)
 * - Pattern (solid, striped, floral, plaid, printed, checkered)
 * - Seasonality (summer, winter, spring, fall, all-season)
 * - Occasion (casual, formal, party, work, gym, travel, streetwear)
 */

const COLOR_MAP = [
  { name: "Black", hex: "#111111", r: 20, g: 20, b: 20 },
  { name: "White", hex: "#FAFAFA", r: 250, g: 250, b: 250 },
  { name: "Beige", hex: "#D8C7B5", r: 216, g: 199, b: 181 },
  { name: "Navy", hex: "#1E293B", r: 30, g: 41, b: 59 },
  { name: "Olive", hex: "#556B2F", r: 85, g: 107, b: 47 },
  { name: "Emerald", hex: "#059669", r: 5, g: 150, b: 105 },
  { name: "Burgundy", hex: "#800020", r: 128, g: 0, b: 32 },
  { name: "Charcoal", hex: "#374151", r: 55, g: 65, b: 81 },
  { name: "Camel", hex: "#C19A6B", r: 193, g: 154, b: 107 },
  { name: "Khaki", hex: "#C3B091", r: 195, g: 176, b: 145 },
  { name: "Brown", hex: "#8B5A2B", r: 139, g: 90, b: 43 },
  { name: "Cream", hex: "#FFFDD0", r: 255, g: 253, b: 208 },
  { name: "Grey", hex: "#9CA3AF", r: 156, g: 163, b: 175 },
  { name: "Blue", hex: "#2563EB", r: 37, g: 99, b: 235 },
  { name: "Red", hex: "#DC2626", r: 220, g: 38, b: 38 },
  { name: "Pink", hex: "#EC4899", r: 236, g: 72, b: 153 },
  { name: "Green", hex: "#16A34A", r: 22, g: 163, b: 74 },
  { name: "Yellow", hex: "#EAB308", r: 234, g: 179, b: 8 },
  { name: "Purple", hex: "#9333EA", r: 147, g: 51, b: 234 },
  { name: "Orange", hex: "#EA580C", r: 234, g: 88, b: 12 },
];

function findNearestColor(r, g, b) {
  let closest = COLOR_MAP[0];
  let minDistance = Infinity;

  for (const c of COLOR_MAP) {
    const dist = Math.sqrt(
      Math.pow(r - c.r, 2) + Math.pow(g - c.g, 2) + Math.pow(b - c.b, 2)
    );
    if (dist < minDistance) {
      minDistance = dist;
      closest = c;
    }
  }

  return closest;
}

export async function extractImageAttributes(imageBuffer, userHint = "") {
  try {
    // 1. Analyze image pixels using Sharp
    const { data, info } = await sharp(imageBuffer)
      .resize(120, 120, { fit: "inside" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    let totalR = 0, totalG = 0, totalB = 0, countedPixels = 0;
    const channels = info.channels;

    // Filter out transparent and pure white/black background pixels
    for (let i = 0; i < data.length; i += channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const alpha = channels === 4 ? data[i + 3] : 255;

      if (alpha > 50) {
        // Exclude extreme white/black background noise
        const isBg = (r > 245 && g > 245 && b > 245) || (r < 10 && g < 10 && b < 10);
        if (!isBg) {
          totalR += r;
          totalG += g;
          totalB += b;
          countedPixels++;
        }
      }
    }

    const avgR = countedPixels ? Math.round(totalR / countedPixels) : 100;
    const avgG = countedPixels ? Math.round(totalG / countedPixels) : 100;
    const avgB = countedPixels ? Math.round(totalB / countedPixels) : 100;

    const detectedColorObj = findNearestColor(avgR, avgG, avgB);
    const color = detectedColorObj.name;
    const colorHex = detectedColorObj.hex;

    // 2. Classify Category and Attributes based on aspect ratio & text hints
    const aspectRatio = info.width / info.height;
    const hint = (userHint || "").toLowerCase();

    let category = "top";
    let sleeveLength = "short";
    let fabric = "cotton";
    let pattern = "solid";
    let season = ["spring", "summer"];
    let occasion = ["casual"];
    let fit = "regular";

    if (hint.includes("pant") || hint.includes("jeans") || hint.includes("trouser") || hint.includes("short") || hint.includes("jogger") || aspectRatio < 0.6) {
      category = "bottom";
      sleeveLength = "not-applicable";
      fabric = hint.includes("jean") || hint.includes("denim") ? "denim" : "cotton";
      occasion = ["casual", "work"];
      season = ["all"];
    } else if (hint.includes("jacket") || hint.includes("coat") || hint.includes("blazer") || hint.includes("hoodie") || hint.includes("cardigan")) {
      category = "outerwear";
      sleeveLength = "long";
      fabric = hint.includes("leather") ? "leather" : hint.includes("wool") ? "wool" : "cotton";
      season = ["fall", "winter"];
      occasion = hint.includes("blazer") ? ["formal", "work"] : ["casual", "travel"];
    } else if (hint.includes("dress") || hint.includes("gown") || hint.includes("frock")) {
      category = "dress";
      sleeveLength = "sleeveless";
      fabric = "silk";
      season = ["spring", "summer"];
      occasion = ["party", "formal"];
    } else if (hint.includes("shoe") || hint.includes("sneaker") || hint.includes("boot") || hint.includes("heel") || hint.includes("loafer") || aspectRatio > 1.2) {
      category = "footwear";
      sleeveLength = "not-applicable";
      fabric = "leather";
      season = ["all"];
      occasion = ["casual", "work"];
    } else if (hint.includes("bag") || hint.includes("watch") || hint.includes("belt") || hint.includes("hat") || hint.includes("glasses")) {
      category = "accessory";
      sleeveLength = "not-applicable";
      fabric = "leather";
      season = ["all"];
      occasion = ["casual", "formal"];
    } else {
      // Default to top / shirt
      category = "top";
      if (hint.includes("full") || hint.includes("sweater") || hint.includes("long")) {
        sleeveLength = "long";
        season = ["fall", "winter"];
      } else if (hint.includes("sleeveless") || hint.includes("tank") || hint.includes("vest")) {
        sleeveLength = "sleeveless";
        season = ["summer"];
      } else {
        sleeveLength = "short";
        season = ["spring", "summer", "all"];
      }

      if (hint.includes("formal") || hint.includes("button") || hint.includes("shirt")) {
        occasion = ["work", "formal"];
        fabric = "cotton";
      } else if (hint.includes("oversize") || hint.includes("street")) {
        occasion = ["casual", "streetwear"];
        fit = "oversized";
      }
    }

    if (hint.includes("stripe")) pattern = "striped";
    if (hint.includes("print") || hint.includes("graphic")) pattern = "printed";
    if (hint.includes("check") || hint.includes("plaid")) pattern = "plaid";
    if (hint.includes("floral")) pattern = "floral";

    return {
      category,
      color,
      colorHex,
      sleeveLength,
      fabric,
      pattern,
      season,
      occasion,
      fit,
      metadataJSON: {
        category,
        color,
        colorHex,
        fit,
        sleeveLength,
        fabric,
        pattern,
        season: season.join(", "),
        occasion: occasion.join(", "),
        autoDetectedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    console.error("AI Preprocessing error:", err);
    return {
      category: "top",
      color: "Beige",
      colorHex: "#D8C7B5",
      sleeveLength: "short",
      fabric: "cotton",
      pattern: "solid",
      season: ["all"],
      occasion: ["casual"],
      fit: "regular",
      metadataJSON: {
        category: "top",
        color: "Beige",
        fit: "regular",
        season: "all",
        occasion: "casual",
        fabric: "cotton",
      },
    };
  }
}
