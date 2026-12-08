// If this import fails in setup, try "@langchain/google/node" (Node-specific entry point).
import { ChatGoogle } from "@langchain/google";
import { requireEnv } from "./config.js";

export function createChatModel({ temperature } = {}) {
  return new ChatGoogle({
    model: requireEnv("GEMINI_MODEL"),
    apiKey: requireEnv("GOOGLE_API_KEY"),
    ...(temperature !== undefined ? { temperature } : {}),
  });
}
