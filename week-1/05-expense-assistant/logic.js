
import { CURRENCY } from "./data.js";

const round2 = (n) => Math.round(n * 100) / 100;
export const normalizeCategory = (category) => String(category ?? "").trim().toLowerCase();

export function createExpenseStore(initial) {
  return initial.map((expense) => ({ ...expense }));
}

export function getTotalExpenses(expenses) {
  return { currency: CURRENCY, total: round2(expenses.reduce((sum, e) => sum + e.amount, 0)) };
}

export function getCategoryExpenses(expenses, category) {
  const key = normalizeCategory(category);
  const items = expenses.filter((e) => e.category === key);
  if (items.length === 0) {
    return {
      found: false,
      category: key,
      message: `No expenses are recorded for the category "${key}".`,
      knownCategories: [...new Set(expenses.map((e) => e.category))].sort(),
    };
  }
  return {
    found: true,
    category: key,
    currency: CURRENCY,
    total: round2(items.reduce((sum, e) => sum + e.amount, 0)),
    transactionCount: items.length,
  };
}

export function getExpenseBreakdown(expenses) {
  const totals = new Map();
  for (const e of expenses) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0);

  const breakdown = [...totals.entries()]
    .map(([category, total]) => ({
      category,
      total: round2(total),
      percentOfTotal: grandTotal ? round2((total / grandTotal) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));

  return {
    currency: CURRENCY,
    total: round2(grandTotal),
    breakdown,
    highestCategory: breakdown[0] ? { category: breakdown[0].category, total: breakdown[0].total } : null,
  };
}

export function getBudgetStatus(expenses, budget, proposedAmount) {
  const spent = round2(expenses.reduce((sum, e) => sum + e.amount, 0));
  const status = {
    currency: CURRENCY,
    monthlyBudget: budget,
    totalSpent: spent,
    remaining: round2(budget - spent),
    overBudget: spent > budget,
    percentUsed: round2((spent / budget) * 100),
  };
  if (proposedAmount !== undefined) {
    const projectedTotal = round2(spent + proposedAmount);
    status.proposedPurchase = {
      amount: proposedAmount,
      projectedTotal,
      withinBudget: projectedTotal <= budget,
      remainingAfterPurchase: round2(budget - projectedTotal),
      exceedsBudgetBy: round2(Math.max(0, projectedTotal - budget)),
    };
  }
  return status;
}

export function addExpense(expenses, { category, amount }) {
  const key = normalizeCategory(category);
  if (!key || key.length > 50) return { added: false, error: "Category must be a non-empty string (max 50 characters)." };
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) {
    return { added: false, error: "Amount must be a positive, finite number." };
  }
  const expense = { id: Math.max(0, ...expenses.map((e) => e.id)) + 1, category: key, amount: round2(amount) };
  expenses.push(expense);
  return { added: true, expense, note: "Stored in memory only. Changes reset when the server restarts." };
}
