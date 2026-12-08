# 06 - AI Shopping Advisor and Market Comparison Agent

Combines internal catalogue tools with Tavily web research in one agent.

**Run:** `npm run start:06` (needs `TAVILY_API_KEY` for external comparisons)

## Endpoint: `POST /shopping/chat`

```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```
Response: `200 { "response": "..." }`.

## Tools

| Tool | Type | Purpose |
|---|---|---|
| `search_product` | custom (Zod) | one product by name |
| `filter_products` | custom (Zod) | category, inclusive `maxPrice`, optional `minRamGB`; returns stock too |
| `check_stock` | custom (Zod) | availability of one product |
| `tavily_search` | external | market prices/specs, only for research or comparison requests |
| `calculate_bundle` | custom (bonus, on by default) | exact combined price, stock and budget check |

Filtering and arithmetic run in JavaScript (`logic.js`). `"16GB"` is parsed to a number; accessories (no RAM) never satisfy a RAM requirement. Out-of-stock items are returned with stock info and the agent must not present them as purchasable. External links in the final answer are checked against what Tavily actually returned.

## Test cases (Postman)

| # | Prompt | Expected |
|---|---|---|
| 1 | Price of MacBook Air? | INR 90,000, no Tavily call |
| 2 | Laptops under or equal to INR 60,000? | Lenovo, ASUS, Dell, Dell flagged out of stock |
| 3 | Is Dell Inspiron available? | Out of stock |
| 4 | Recommend an available 16GB laptop within INR 60,000 | ASUS Vivobook |
| 5 | Compare ASUS Vivobook with online prices | Store tool + Tavily; store vs online separated; model-variant uncertainty disclosed |
| 6 | I need a laptop and accessories within INR 60,000 | Multiple lookups, budget-aware suggestion |
| 7 | What is an operating system? | Direct answer, no tools |
| 8 | `""` | HTTP 400 |

The terminal log must show **no** `tavily_search` for tests 1-4 and 6-7.
