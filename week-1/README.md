# AI Engineering - Week 1 Assignments

Six independent backend apps (Node.js + Express) built on Gemini, LangChain, Tavily and Zod.

| # | Assignment | Concept | Run | Port |
|---|---|---|---|---|
| 01 | [Customer Support Assistant](01-customer-support/README.md) | Gemini SDK | `npm run start:01` | 3001 |
| 02 | [Interview Feedback System](02-interview-feedback/README.md) | LangChain `invoke` | `npm run start:02` | 3002 |
| 03 | [Career Research Assistant](03-career-research/README.md) | Agent + Tavily | `npm run start:03` | 3003 |
| 04 | [University Helpdesk Agent](04-university-helpdesk/README.md) | Custom tool | `npm run start:04` | 3004 |
| 05 | [Smart Expense Assistant](05-expense-assistant/README.md) | Multiple custom tools | `npm run start:05` | 3005 |
| 06 | [Shopping Advisor](06-shopping-advisor/README.md) | Internal + external tools | `npm run start:06` | 3006 |

## Setup

Requires Node.js 20+.

```bash
cd week-1
npm install express dotenv @google/genai langchain @langchain/google @langchain/tavily zod
```

Create your environment file (never commit it):

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```
```bash
# Mac / Linux
cp .env.example .env
```

Then edit `.env`: set `GOOGLE_API_KEY`, `GEMINI_MODEL` (the model id used in class) and, for assignments 03 and 06, `TAVILY_API_KEY`.

Run one assignment at a time (they use different ports, so you can also run several in separate terminals).

## Project layout

```
week-1/
  shared/            reusable helpers: env config, Express setup, validation,
                     final-message extraction, URL safety net, Tavily tool, Gemini client
  01-customer-support/ ... 06-shopping-advisor/   one folder per assignment (index.js is the entry file)
  tests/             offline unit tests for validation and business logic
```

## Common behaviour

- Invalid input returns **HTTP 400** `{ "error": "Invalid request", "details": [...] }` before any model call.
- Failed AI/search calls or empty answers return **HTTP 502** with a generic message (no secrets or provider details).
- Success returns **HTTP 200** `{ "response": "<non-empty text>" }`.
- Agent endpoints return only the final AI text. Tool calls and results are logged in the terminal for verification, never sent to the client.
- User text and web search results are treated as data, not instructions.

## Tests (no API keys needed)

```bash
npm test
```



