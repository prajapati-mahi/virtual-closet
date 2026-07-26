// Approximate hue position (0-360) for each color name used in ClosetItem/Product.
// "brown" is treated near orange's hue since it's a desaturated orange in practice.
const COLOR_HUES = {
  red: 0,
  orange: 30,
  brown: 25,
  yellow: 55,
  olive: 70,
  green: 120,
  blue: 220,
  purple: 280,
  pink: 330,
};

// These pair reliably with almost anything in real styling — treated as
// "always compatible" rather than scored on hue distance.
const NEUTRALS = ["black", "white", "grey", "navy", "beige"];

export function isCompatible(colorA, colorB) {
  if (!colorA || !colorB) return true; // missing data — don't penalize
  if (colorA === colorB) return true; // monochrome always works
  if (NEUTRALS.includes(colorA) || NEUTRALS.includes(colorB)) return true;

  const hueA = COLOR_HUES[colorA];
  const hueB = COLOR_HUES[colorB];
  if (hueA === undefined || hueB === undefined) return true; // unknown color name

  const diff = Math.min(Math.abs(hueA - hueB), 360 - Math.abs(hueA - hueB));
  // Analogous (close on the wheel) or complementary (roughly opposite)
  return diff <= 40 || (diff >= 150 && diff <= 210);
}