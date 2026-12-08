import { extractText } from "../shared/agent.js";
import { createChatModel } from "../shared/models.js";
import { createApp, finalizeApp, sendBadRequest, sendUpstreamError, start } from "../shared/http.js";
import { validateEvaluateRequest } from "./validation.js";
import { SYSTEM_PROMPT, buildUserPrompt, hasValidScore } from "./prompt.js";

const llm = createChatModel({ temperature: 0.2 });

const app = createApp();

app.post("/interview/evaluate", async (req, res) => {
  const { errors, value } = validateEvaluateRequest(req.body);
  if (errors.length) return sendBadRequest(res, errors);

  try {
    
    const aiMessage = await llm.invoke([
      ["system", SYSTEM_PROMPT],
      ["human", buildUserPrompt(value)],
    ]);

    const text = extractText(aiMessage.content);
    if (!text || !hasValidScore(text)) {
      console.error("[llm] empty or badly formatted evaluation");
      return sendUpstreamError(res);
    }
    return res.status(200).json({ response: text });
  } catch (err) {
    console.error("[llm] request failed:", err?.message ?? err);
    return sendUpstreamError(res);
  }
});

finalizeApp(app);
start(app, "02 Interview Feedback", 3002);
