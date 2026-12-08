# 03 - AI Career Research Assistant (LangChain agent + Tavily)

Researches current job requirements for a target role, compares them with the student's skills and returns a roadmap.

**Run:** `npm run start:03` (needs `GOOGLE_API_KEY`, `GEMINI_MODEL`, `TAVILY_API_KEY`)

## Endpoint: `POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
`currentSkills` is an array of strings (may be empty). Bonus: optional integer `weeksAvailable` (1-52) adapts the roadmap length.
Response: `200 { "response": "..." }` containing market requirements, strengths, gaps, roadmap, projects and sources.

## How it works

- `createAgent` with the Gemini model and a Tavily search tool (`shared/tavily.js`).
- The system prompt (`instructions.js`) requires at least two searches before market claims and forbids invented vacancies, statistics and links.
- **Execution check:** if the trace shows no search call, the request is retried once; if it still did not search, the answer is prefixed with a notice that nothing is verified.
- **Link safety net:** any URL in the final answer that Tavily did not return is replaced with `[link removed: not in search results]`.
- If Tavily fails, the tool returns `SEARCH_FAILED` so the agent discloses it instead of inventing evidence.
- Only the final AI text is returned; the terminal shows `[tool] tavily_search query=...` lines.

## Test cases (Postman)

| # | Request | Expected |
|---|---|---|
| 1 | Frontend Developer, skills `["React","HTML","CSS"]` | Frontend-specific roadmap |
| 2 | Backend Developer, `["Node.js","Express"]` | Backend-specific roadmap |
| 3 | AI Engineer, `[]`, Fresher | Beginner-friendly plan |
| 4 | Same role, location "Germany" | Location-relevant research |
| 5 | Remove `TAVILY_API_KEY` value temporarily (or use a wrong key) | Disclosure that search failed |
| 6 | Missing `targetRole` | HTTP 400 |
| 7 | Bonus: `"weeksAvailable": 8` | Eight-week roadmap |

Open a few returned links and check that they support the claims they are attached to.
