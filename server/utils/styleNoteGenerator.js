const OPENERS = {
  high: ["This one's a strong match —", "Great harmony here —", "This pairing really works —"],
  mid: ["This works well —", "A solid combo —"],
  low: ["This is a bolder pairing —", "An unconventional mix —"],
};

const OCCASION_FLAVOR = {
  casual: "relaxed and easy for a casual day.",
  formal: "polished enough for a formal setting.",
  work: "office-appropriate and put together.",
  party: "eye-catching for a night out.",
  gym: "functional and comfortable for an active day.",
  travel: "easy to move in while traveling.",
};

const MOOD_FLAVOR = {
  confident: "bold and confident.",
  relaxed: "easy and low-key.",
  bold: "makes a statement.",
  minimal: "clean and minimal.",
  playful: "fun and playful.",
};

function colorReasoning(colorA, colorB, neutrals) {
  if (colorA === colorB) return `The matching ${colorA} tones keep it cohesive.`;
  if (neutrals.includes(colorA) || neutrals.includes(colorB)) {
    const neutral = neutrals.includes(colorA) ? colorA : colorB;
    const other = neutral === colorA ? colorB : colorA;
    return `${neutral} is a flexible neutral that lets the ${other} stand out.`;
  }
  return `${colorA} and ${colorB} sit close enough on the color wheel to read as intentional.`;
}

export function generateStyleNote({ items, harmonyScore, occasion, mood }) {
  const tier = harmonyScore >= 75 ? "high" : harmonyScore >= 40 ? "mid" : "low";
  const opener = OPENERS[tier][Math.floor(Math.random() * OPENERS[tier].length)];

  const neutrals = ["black", "white", "grey", "navy", "beige"];
  const reasoning = colorReasoning(items[0].color, items[1].color, neutrals);

  const occasionText = OCCASION_FLAVOR[occasion] || "versatile for most days.";
  const moodText = mood && MOOD_FLAVOR[mood] ? ` ${MOOD_FLAVOR[mood]}` : "";

  return `${opener} ${reasoning} It's ${occasionText}${moodText}`;
}