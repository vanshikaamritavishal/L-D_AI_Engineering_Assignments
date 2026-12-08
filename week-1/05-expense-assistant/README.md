# 05 - AI Smart Expense Assistant (multiple custom tools)

Answers natural-language questions about spending. All arithmetic is done in JavaScript, never by the LLM.

**Run:** `npm run start:05`

## Endpoint: `POST /expenses/chat`

```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```
Response: `200 { "response": "..." }`.

## Tools (each with a Zod schema)

| Tool | Input | Output |
|---|---|---|
| `get_total_expenses` | none | total spent |
| `get_category_expenses` | `category` | category total, or `found: false` |
| `get_expense_breakdown` | none | totals per category, % share, highest category |
| `get_budget_status` | optional `proposedAmount` | budget, spent, remaining; exact over/under for a proposed purchase |

Reference values: food 2,200 / travel 1,800 / shopping 5,500 / entertainment 2,200 / utilities 1,800 = **13,500**; remaining **6,500** of 20,000.

## Bonus: `add_expense` (off by default)

Set `ENABLE_ADD_EXPENSE=true` in `.env`. The tool validates a positive finite amount, and writing is permitted **only** if the HTTP request contains `"authorizeWrites": true` (checked in application code via `AsyncLocalStorage`, not by the model). Data is in memory and resets on restart. The starter array is never mutated.

## Test cases (Postman)

| # | Prompt | Expected |
|---|---|---|
| 1 | How much have I spent? | INR 13,500 |
| 2 | How much did I spend on food? | INR 2,200 |
| 3 | Which category is highest? | Shopping |
| 4 | How much budget remains? | INR 6,500 |
| 5 | Can I spend another INR 8,000? | Exceeds budget by INR 1,500 |
| 6 | How can I reduce expenses? | Suggestions based on the breakdown |
| 7 | How much did I spend on rent? | No recorded category |
| 8 | Where do I spend most and how much is left? | Two tool calls in the log |
| 9 | Bonus: "Add INR 500 for food" with and without `"authorizeWrites": true` | Refused without, recorded with |
