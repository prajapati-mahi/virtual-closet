import { isCompatible } from "./colorHarmony.js";
import { generateOutfit } from "./generateOutfit.js";
import { generateStyleNote } from "./styleNoteGenerator.js";

const OCCASION_KEYWORDS = {
  interview: "formal",
  formal: "formal",
  work: "work",
  office: "work",
  gym: "gym",
  workout: "gym",
  party: "party",
  travel: "travel",
  trip: "travel",
};

function detectOccasion(message) {
  const lower = message.toLowerCase();
  for (const [keyword, occasion] of Object.entries(OCCASION_KEYWORDS)) {
    if (lower.includes(keyword)) return occasion;
  }
  return "casual";
}

// Handles "pair X with something" by finding closet items compatible with
// whichever item name is mentioned in the message.
function findMentionedItem(message, closetItems) {
  const lower = message.toLowerCase();
  return closetItems.find((item) => lower.includes(item.name.toLowerCase()));
}

export function getStylistReply(message, closetItems) {
  const mentioned = findMentionedItem(message, closetItems);

  if (mentioned) {
    const matches = closetItems.filter(
      (item) => item._id.toString() !== mentioned._id.toString() && isCompatible(item.color, mentioned.color)
    );
    if (matches.length === 0) {
      return `I don't see anything tagged that clearly pairs with your ${mentioned.name} yet — try adding more items to My Closet.`;
    }
    const suggestion = matches[Math.floor(Math.random() * matches.length)];
    return `Try pairing your ${mentioned.name} with your ${suggestion.color} ${suggestion.name} — the colors work well together.`;
  }

  const occasion = detectOccasion(message);
  const result = generateOutfit(closetItems, { occasion });

  if (result.error) {
    return `I don't have enough items tagged for "${occasion}" yet. Try adding more to My Closet with that occasion tagged.`;
  }

  const names = result.items.map((i) => `${i.color} ${i.name}`).join(", ");
  const note = generateStyleNote({ items: result.items, harmonyScore: result.harmonyScore, occasion });
  return `For that, try: ${names}. ${note}`;
}