/** Helpers for working with LangChain message objects (no LangChain imports needed). */

export function messageType(message) {
  if (!message) return undefined;
  if (typeof message.getType === "function") return message.getType();
  return message.type ?? message.role;
}

export function extractText(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((block) => {
        if (typeof block === "string") return block;
        if (block && block.type === "text" && typeof block.text === "string") return block.text;
        return "";
      })
      .join("")
      .trim();
  }
  return "";
}

export function extractFinalText(messages) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    if (messageType(message) !== "ai") continue;
    if (Array.isArray(message.tool_calls) && message.tool_calls.length > 0) continue;
    const text = extractText(message.content);
    if (text) return text;
  }
  return "";
}

export function getToolMessages(messages) {
  return messages.filter((m) => messageType(m) === "tool");
}

/** Names of the tools that actually returned a result during this run. */
export function toolsUsed(messages) {
  return getToolMessages(messages).map((m) => m.name ?? "unknown");
}

export async function runAgent(agent, userMessage, { recursionLimit = 20 } = {}) {
  const result = await agent.invoke(
    { messages: [{ role: "user", content: userMessage }] },
    { recursionLimit }
  );
  const messages = result?.messages ?? [];
  const used = toolsUsed(messages);
  console.log(`[agent] tools executed: ${used.length ? used.join(", ") : "(none)"}`);
  return { text: extractFinalText(messages), messages };
}
