const URL_PATTERN = /https?:\/\/[^\s"'<>\\)\]]+/g;
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

function normalize(url) {
  return url.replace(TRAILING_PUNCTUATION, "").replace(/\/+$/, "").toLowerCase();
}

/** All URLs that appeared in tool results (i.e. were actually retrieved). */
export function collectRetrievedUrls(toolMessages) {
  const retrieved = new Set();
  for (const message of toolMessages) {
    const raw =
      typeof message.content === "string" ? message.content : JSON.stringify(message.content ?? "");
    for (const match of raw.match(URL_PATTERN) ?? []) retrieved.add(normalize(match));
  }
  return retrieved;
}

/**
 * Safety net against fabricated links: any URL in the final text that was not
 * returned by a search tool is replaced with a notice.
 */
export function redactUnretrievedUrls(text, retrievedUrls) {
  return text.replace(URL_PATTERN, (match) => {
    const trailing = match.match(TRAILING_PUNCTUATION)?.[0] ?? "";
    const core = trailing ? match.slice(0, -trailing.length) : match;
    return retrievedUrls.has(normalize(core)) ? match : `[link removed: not in search results]${trailing}`;
  });
}
