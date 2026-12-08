import { tool } from "langchain";
import { z } from "zod";
import { monthlyBudget, starterExpenses } from "./data.js";
import {
  addExpense,
  createExpenseStore,
  getBudgetStatus,
  getCategoryExpenses,
  getExpenseBreakdown,
  getTotalExpenses,
} from "./logic.js";
import { requestContext } from "./context.js";

export const store = createExpenseStore(starterExpenses);

const log = (name, args) => console.log(`[tool] ${name} ${JSON.stringify(args)}`);
const empty = z.object({});

export const getTotalExpensesTool = tool(
  async () => {
    log("get_total_expenses", {});
    return JSON.stringify(getTotalExpenses(store));
  },
  {
    name: "get_total_expenses",
    description: "Get the total amount spent this month across all categories (INR).",
    schema: empty,
  }
);

export const getCategoryExpensesTool = tool(
  async ({ category }) => {
    log("get_category_expenses", { category });
    return JSON.stringify(getCategoryExpenses(store, category));
  },
  {
    name: "get_category_expenses",
    description:
      "Get the total spent in ONE category (for example food, travel, shopping, entertainment, utilities). Returns found:false if nothing is recorded for that category.",
    schema: z.object({ category: z.string().min(1).describe("Expense category name, e.g. food") }),
  }
);

export const getExpenseBreakdownTool = tool(
  async () => {
    log("get_expense_breakdown", {});
    return JSON.stringify(getExpenseBreakdown(store));
  },
  {
    name: "get_expense_breakdown",
    description:
      "Get spending grouped by category (highest first, with percentage of total) and the highest-spending category. Use for 'where am I spending most' and for budgeting suggestions.",
    schema: empty,
  }
);

export const getBudgetStatusTool = tool(
  async ({ proposedAmount }) => {
    log("get_budget_status", { proposedAmount });
    return JSON.stringify(getBudgetStatus(store, monthlyBudget, proposedAmount));
  },
  {
    name: "get_budget_status",
    description:
      "Get the monthly budget, total spent and remaining balance. If the user asks whether they can spend an extra amount, pass it as proposedAmount to get the exact projected total and whether it exceeds the budget.",
    schema: z.object({
      proposedAmount: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional extra amount in INR the user is considering spending"),
    }),
  }
);

export const addExpenseTool = tool(
  async ({ category, amount }) => {
    log("add_expense", { category, amount });
    if (!requestContext.getStore()?.writeAuthorized) {
      return JSON.stringify({
        added: false,
        reason: "NOT_AUTHORIZED",
        message:
          'The user has not authorized changes to expense data. Tell them to resend the request with "authorizeWrites": true if they want it recorded.',
      });
    }
    return JSON.stringify(addExpense(store, { category, amount }));
  },
  {
    name: "add_expense",
    description:
      "Record a new expense. Only use when the user explicitly asks to add/record an expense. The change is held in memory only and resets when the server restarts.",
    schema: z.object({
      category: z.string().min(1).describe("Category of the expense, e.g. food"),
      amount: z.number().finite().positive().describe("Positive amount in INR"),
    }),
  }
);
