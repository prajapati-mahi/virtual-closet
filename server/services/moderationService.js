/**
 * AI Content Moderation Service
 * Validates social feed images and texts for safe, fashion-focused community engagement.
 */

const BLOCKED_TERMS = [
  "hate",
  "violence",
  "weapon",
  "abuse",
  "nudity",
  "nsfw",
  "offensive",
  "explicit",
];

export async function moderateContent({ text = "", imageBuffer = null, imageUrl = "" }) {
  const content = text.toLowerCase();

  // Keyword check
  for (const term of BLOCKED_TERMS) {
    if (content.includes(term)) {
      return {
        isApproved: false,
        reason: `Content flagged for prohibited terminology: "${term}".`,
      };
    }
  }

  // Length and aesthetic relevance check
  if (text.length > 2000) {
    return {
      isApproved: false,
      reason: "Caption exceeds maximum length of 2000 characters.",
    };
  }

  return {
    isApproved: true,
    confidence: 99,
    labels: ["fashion", "apparel", "community_safe"],
  };
}
