// Approximate hue position (0-360) for each color name used in ClosetItem/Product.
const COLOR_HUES = {
  red: 0,
  orange: 30,
  brown: 25,
  camel: 35,
  khaki: 45,
  yellow: 55,
  olive: 70,
  emerald: 155,
  green: 120,
  blue: 220,
  navy: 230,
  purple: 280,
  pink: 330,
  burgundy: 345,
};

const NEUTRALS = ["black", "white", "grey", "charcoal", "navy", "beige", "cream"];

export function getHarmonyScore(colorA, colorB) {
  if (!colorA || !colorB) return 85;
  const a = colorA.toLowerCase().trim();
  const b = colorB.toLowerCase().trim();

  // Monochromatic match
  if (a === b) return 96;

  // Neutral pairing
  if (NEUTRALS.includes(a) || NEUTRALS.includes(b)) return 92;

  const hueA = COLOR_HUES[a];
  const hueB = COLOR_HUES[b];
  if (hueA === undefined || hueB === undefined) return 80;

  const diff = Math.min(Math.abs(hueA - hueB), 360 - Math.abs(hueA - hueB));

  // Analogous (harmonious neighbors on the color wheel: diff <= 45)
  if (diff <= 45) return Math.round(94 - diff * 0.2);

  // Complementary (bold vibrant contrast: 150 <= diff <= 210)
  if (diff >= 150 && diff <= 210) return Math.round(90 + (30 - Math.abs(diff - 180)) * 0.2);

  // Triadic (vibrant artistic balance: 110 <= diff <= 130)
  if (diff >= 110 && diff <= 130) return 86;

  // Moderate harmony
  return Math.max(65, Math.round(78 - Math.abs(diff - 90) * 0.15));
}

export function isCompatible(colorA, colorB) {
  const score = getHarmonyScore(colorA, colorB);
  return score >= 75;
}