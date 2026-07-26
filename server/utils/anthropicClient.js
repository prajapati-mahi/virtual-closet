import axios from "axios";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

export async function askClaude(promptText, maxTokens = 200) {
  const response = await axios.post(
    ANTHROPIC_API_URL,
    {
      model: "claude-haiku-4-5-20251001",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: promptText }],
    },
    {
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
    }
  );

  const textBlock = response.data.content.find((block) => block.type === "text");
  return textBlock?.text?.trim() || "";
}