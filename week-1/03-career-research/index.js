import { createAgent } from "langchain";
import { createChatModel } from "../shared/models.js";
import { createTavilySearchTool, SEARCH_TOOL_NAME } from "../shared/tavily.js";
import { getToolMessages, runAgent } from "../shared/agent.js";
import { collectRetrievedUrls, redactUnretrievedUrls } from "../shared/urls.js";
import { createApp, finalizeApp, sendBadRequest, sendUpstreamError, start } from "../shared/http.js";
import { validateCareerRequest } from "./validation.js";
import { buildCareerInstructions, buildProfileMessage } from "./instructions.js";

// Model and search tool are created once at startup.
const model = createChatModel();
const searchTool = createTavilySearchTool({ maxResults: 6, topic: "general", searchDepth: "basic" });

const agent = createAgent({
  model,
  tools: [searchTool],
  systemPrompt: buildCareerInstructions(new Date().toISOString().slice(0, 10)),
});

const searchCalls = (messages) => messages.filter((m) => m.name === SEARCH_TOOL_NAME).length;

const NO_SEARCH_NOTICE =
  "Note: live web search was not performed for this answer, so none of the market information below is verified by search.\n\n";

const app = createApp();

app.post("/career/analyze", async (req, res) => {
  const { errors, value } = validateCareerRequest(req.body);
  if (errors.length) return sendBadRequest(res, errors);

  try {
    const userMessage = buildProfileMessage(value);
    let { text, messages } = await runAgent(agent, userMessage);

    
    let noSearch = searchCalls(messages) === 0;
    if (noSearch) {
      console.warn("[agent] no search performed, retrying once with a reminder");
      ({ text, messages } = await runAgent(
        agent,
        `${userMessage}\n\nReminder: you MUST call tavily_search before making any market claims.`
      ));
      noSearch = searchCalls(messages) === 0;
    }

    if (!text) {
      console.error("[agent] empty final answer");
      return sendUpstreamError(res);
    }

    text = redactUnretrievedUrls(text, collectRetrievedUrls(getToolMessages(messages)));
    if (noSearch) text = NO_SEARCH_NOTICE + text;

    return res.status(200).json({ response: text });
  } catch (err) {
    console.error("[agent] request failed:", err?.message ?? err);
    return sendUpstreamError(res);
  }
});

finalizeApp(app);
start(app, "03 Career Research", 3003);
