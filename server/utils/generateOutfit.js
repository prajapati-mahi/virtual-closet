import { isCompatible } from "./colorHarmony.js";

function filterByContext(items, occasion, season) {
  return items.filter((item) => {
    const occasionOk = !occasion || item.occasion.length === 0 || item.occasion.includes(occasion);
    const seasonOk =
      !season || item.season.length === 0 || item.season.includes(season) || item.season.includes("all");
    return occasionOk && seasonOk;
  });
}

function groupByCategory(items) {
  return {
    top: items.filter((i) => i.category === "top"),
    bottom: items.filter((i) => i.category === "bottom"),
    outerwear: items.filter((i) => i.category === "outerwear"),
    footwear: items.filter((i) => i.category === "footwear"),
    accessory: items.filter((i) => i.category === "accessory"),
  };
}

// Picks the best-compatible top+bottom pair (and adds outerwear/footwear/accessory
// where a compatible option exists), then returns the chosen items with a harmony score.
export function generateOutfit(allItems, { occasion, season } = {}) {
  const filtered = filterByContext(allItems, occasion, season);
  const grouped = groupByCategory(filtered);

  if (grouped.top.length === 0 || grouped.bottom.length === 0) {
    return { error: "Not enough tops and bottoms tagged for this occasion/season to generate an outfit." };
  }

  // Score every top+bottom pair, prefer compatible ones, break ties randomly for variety
  const pairs = [];
  for (const top of grouped.top) {
    for (const bottom of grouped.bottom) {
      pairs.push({ top, bottom, compatible: isCompatible(top.color, bottom.color) });
    }
  }

  const compatiblePairs = pairs.filter((p) => p.compatible);
  const chosenPair = compatiblePairs.length > 0
    ? compatiblePairs[Math.floor(Math.random() * compatiblePairs.length)]
    : pairs[Math.floor(Math.random() * pairs.length)];

  const outfit = [chosenPair.top, chosenPair.bottom];
  const usedColors = [chosenPair.top.color, chosenPair.bottom.color];

  // Add one compatible footwear/outerwear/accessory item if available — optional, skip if none fit
  for (const category of ["footwear", "outerwear", "accessory"]) {
    const candidates = grouped[category].filter((item) =>
      usedColors.every((c) => isCompatible(item.color, c))
    );
    if (candidates.length > 0) {
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      outfit.push(pick);
      usedColors.push(pick.color);
    }
  }

  // Harmony score: % of all pairwise combinations in the final outfit that are compatible
  let compatibleCount = 0;
  let totalCount = 0;
  for (let i = 0; i < outfit.length; i++) {
    for (let j = i + 1; j < outfit.length; j++) {
      totalCount++;
      if (isCompatible(outfit[i].color, outfit[j].color)) compatibleCount++;
    }
  }
  const harmonyScore = totalCount === 0 ? 100 : Math.round((compatibleCount / totalCount) * 100);

  return { items: outfit, harmonyScore };
}