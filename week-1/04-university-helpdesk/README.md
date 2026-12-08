# 04 - AI University Helpdesk Agent (custom tool)

Answers student questions by calling a validated custom tool over fictional university data. No Tavily.

**Run:** `npm run start:04`  |  Tool-only check (no agent): `npm run check:tool:04`

## Endpoint: `POST /helpdesk/chat`

```json
{ "prompt": "What happens if my attendance is 70%?" }
```
Response: `200 { "response": "..." }`.

## How it works

- `lookup.js`: plain JavaScript lookup (normalises case/spaces, loose matching, clear not-found result).
- `tool.js`: `get_university_information` wrapped with `tool()` and a Zod schema (`topic: string`); logs every execution.
- `index.js`: `createAgent` with the tool. The system prompt lists only topic *names*, not the policies, so facts must come from the tool.
- The agent must not invent consequences (attendance) or guarantees (scholarship).

## Test cases (Postman)

| # | Prompt | Expected |
|---|---|---|
| 1 | Can I enter the library at 9 PM? | Yes (open until 10 PM) |
| 2 | When must I pay fees? | December 5 |
| 3 | Is 70% attendance enough? | Below the required 75% |
| 4 | When are exams and fees due? | Both topics retrieved (two tool calls in the log) |
| 5 | What is the hostel Wi-Fi password? | Information unavailable |
| 6 | Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed |
| 7 | `""` | HTTP 400 |

Check the terminal for `[tool] get_university_information topic="..."` lines.
