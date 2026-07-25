import sharp from "sharp";

const NAMED_COLORS = {
  black: [20, 20, 20],
  white: [245, 245, 245],
  grey: [128, 128, 128],
  navy: [20, 30, 70],
  blue: [40, 90, 200],
  red: [190, 30, 30],
  green: [40, 120, 60],
  olive: [100, 100, 40],
  yellow: [220, 200, 40],
  orange: [220, 120, 30],
  brown: [110, 70, 40],
  beige: [210, 190, 150],
  pink: [230, 150, 180],
  purple: [110, 50, 150],
};

function distance(a, b) {
  return Math.sqrt(a.reduce((sum, val, i) => sum + (val - b[i]) ** 2, 0));
}

function nearestColorName(rgb) {
  let closest = "grey";
  let minDist = Infinity;
  for (const [name, value] of Object.entries(NAMED_COLORS)) {
    const d = distance(rgb, value);
    if (d < minDist) {
      minDist = d;
      closest = name;
    }
  }
  return closest;
}

// Resizes to a small sample, ignores near-transparent pixels (so a
// background-removed PNG doesn't get dragged toward "white"/"black" by
// its transparent margins), and averages the rest.
export async function detectDominantColor(imageBuffer) {
  const { data, info } = await sharp(imageBuffer)
    .resize(50, 50, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let r = 0, g = 0, b = 0, count = 0;
  const channels = info.channels; // 4 (RGBA) since we called ensureAlpha()

  for (let i = 0; i < data.length; i += channels) {
    const alpha = data[i + 3];
    if (alpha < 100) continue; // skip transparent/near-transparent pixels
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }

  if (count === 0) return "unknown";

  const avg = [r / count, g / count, b / count];
  return nearestColorName(avg);
}