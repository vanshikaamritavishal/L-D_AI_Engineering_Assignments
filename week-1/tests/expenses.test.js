import test from "node:test";
import assert from "node:assert/strict";
import { monthlyBudget, starterExpenses } from "../05-expense-assistant/data.js";
import {
  addExpense,
  createExpenseStore,
  getBudgetStatus,
  getCategoryExpenses,
  getExpenseBreakdown,
  getTotalExpenses,
} from "../05-expense-assistant/logic.js";

const store = () => createExpenseStore(starterExpenses);

test("05: reference totals match the assignment table", () => {
  const e = store();
  assert.equal(getTotalExpenses(e).total, 13500);
  const expected = { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 };
  for (const [category, total] of Object.entries(expected)) {
    assert.equal(getCategoryExpenses(e, category).total, total, category);
  }
});

test("05: breakdown is grouped by amount and highest category is shopping", () => {
  const b = getExpenseBreakdown(store());
  assert.equal(b.breakdown.length, 5);
  assert.deepEqual(b.highestCategory, { category: "shopping", total: 5500 });
  assert.equal(b.breakdown.reduce((s, c) => s + c.total, 0), 13500);
});

test("05: budget status and the 'another INR 8,000' case", () => {
  const s = getBudgetStatus(store(), monthlyBudget);
  assert.equal(s.remaining, 6500);
  assert.equal(s.overBudget, false);
  const p = getBudgetStatus(store(), monthlyBudget, 8000).proposedPurchase;
  assert.equal(p.withinBudget, false);
  assert.equal(p.exceedsBudgetBy, 1500);
  assert.equal(getBudgetStatus(store(), monthlyBudget, 6500).proposedPurchase.withinBudget, true);
});

test("05: unknown category (rent) and case-insensitivity", () => {
  const r = getCategoryExpenses(store(), "rent");
  assert.equal(r.found, false);
  assert.ok(r.knownCategories.includes("food"));
  assert.equal(getCategoryExpenses(store(), " FOOD ").total, 2200);
});

test("05: empty data does not break anything", () => {
  assert.equal(getTotalExpenses([]).total, 0);
  assert.equal(getExpenseBreakdown([]).highestCategory, null);
  assert.equal(getBudgetStatus([], 20000).remaining, 20000);
});

test("05 bonus: addExpense validates and never mutates the starter data", () => {
  const e = store();
  assert.equal(addExpense(e, { category: "food", amount: 100 }).added, true);
  assert.equal(getTotalExpenses(e).total, 13600);
  for (const amount of [0, -5, NaN, Infinity, "10", undefined]) {
    assert.equal(addExpense(e, { category: "food", amount }).added, false);
  }
  assert.equal(addExpense(e, { category: "  ", amount: 10 }).added, false);
  assert.equal(starterExpenses.length, 10);
  assert.equal(getTotalExpenses(store()).total, 13500);
});
