import { GoogleGenAI } from "@google/genai";
import { requireEnv } from "../shared/config.js";
import { createApp, finalizeApp, sendBadRequest, sendUpstreamError, start } from "../shared/http.js";
import { validateSupportRequest } from "./validation.js";
import { buildSystemInstruction, buildUserContents } from "./prompt.js";

const ai = new GoogleGenAI({ apiKey: requireEnv("GOOGLE_API_KEY") });
const MODEL = requireEnv("GEMINI_MODEL");
const SYSTEM_INSTRUCTION = buildSystemInstruction();

const app = createApp();

app.post("/support/reply", async (req, res) => {
  const { errors, value } = validateSupportRequest(req.body);
  if (errors.length) return sendBadRequest(res, errors);

  try {
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: buildUserContents(value),
      config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.3 },
    });

    const text = result.text?.trim();
    if (!text) {
      console.error("[gemini] empty response");
      return sendUpstreamError(res);
    }
    return res.status(200).json({ response: text });
  } catch (err) {
    console.error("[gemini] request failed:", err?.message ?? err);
    return sendUpstreamError(res);
  }
});

finalizeApp(app);
start(app, "01 Customer Support", 3001);
