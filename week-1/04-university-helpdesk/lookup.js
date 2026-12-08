import { universityInformation } from "./data.js";

export function normalizeTopic(topic) {
  return String(topic ?? "").toLowerCase().trim().replace(/\s+/g, " ");
}


export function lookupUniversityInformation(topic, data = universityInformation) {
  const query = normalizeTopic(topic);
  let matches = query ? data.filter((entry) => entry.topic === query) : [];

  if (matches.length === 0 && query.length >= 3) {
    matches = data.filter((entry) => entry.topic.includes(query) || query.includes(entry.topic));
  }

  if (matches.length === 0) {
    return {
      found: false,
      requestedTopic: query,
      message: "No information is available for this topic in the university records.",
      availableTopics: data.map((entry) => entry.topic),
    };
  }
  return {
    found: true,
    results: matches.map(({ topic: t, information }) => ({ topic: t, information })),
  };
}
