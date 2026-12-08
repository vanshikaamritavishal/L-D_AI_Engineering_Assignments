import test from "node:test";
import assert from "node:assert/strict";
import { extractFinalText, extractText, toolsUsed } from "../shared/agent.js";
import { collectRetrievedUrls, redactUnretrievedUrls } from "../shared/urls.js";

test("extractText handles strings and content blocks (ignores non-text blocks)", () => {
  assert.equal(extractText("  hi  "), "hi");
  assert.equal(extractText([{ type: "thinking", thinking: "secret" }, { type: "text", text: "Hello " }, { type: "text", text: "world" }]), "Hello world");
  assert.equal(extractText(undefined), "");
});

test("extractFinalText returns only the last real AI answer, not tool requests or tool output", () => {
  const messages = [
    { type: "human", content: "q" },
    { type: "ai", content: "", tool_calls: [{ name: "x", args: {} }] },
    { type: "tool", name: "x", content: "RAW TOOL OUTPUT" },
    { type: "ai", content: [{ type: "text", text: "Final answer" }], tool_calls: [] },
  ];
  assert.equal(extractFinalText(messages), "Final answer");
  assert.deepEqual(toolsUsed(messages), ["x"]);
  assert.equal(extractFinalText([{ type: "human", content: "q" }]), "");
});

test("URLs: only retrieved links survive", () => {
  const retrieved = collectRetrievedUrls([
    { content: JSON.stringify({ results: [{ url: "https://real.example.com/jobs/" }] }) },
  ]);
  const text = "See https://real.example.com/jobs. Also https://fake.example.org/made-up and (https://real.example.com/jobs).";
  const out = redactUnretrievedUrls(text, retrieved);
  assert.match(out, /https:\/\/real\.example\.com\/jobs\./);
  assert.doesNotMatch(out, /fake\.example\.org/);
  assert.match(out, /link removed/);
});

test("URLs: with no search results every link is removed", () => {
  const out = redactUnretrievedUrls("Visit https://invented.dev now", collectRetrievedUrls([]));
  assert.doesNotMatch(out, /invented\.dev/);
});
