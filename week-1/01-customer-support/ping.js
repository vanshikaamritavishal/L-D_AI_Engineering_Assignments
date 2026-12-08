
import { GoogleGenAI } from "@google/genai";
import { requireEnv } from "../shared/config.js";

const ai = new GoogleGenAI({ apiKey: requireEnv("GOOGLE_API_KEY") });
const response = await ai.models.generateContent({
  model: requireEnv("GEMINI_MODEL"),
  contents: "Say hello in one short sentence.",
});
console.log("Gemini says:", response.text);
