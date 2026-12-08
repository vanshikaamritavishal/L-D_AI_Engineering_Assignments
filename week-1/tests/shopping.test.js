import test from "node:test";
import assert from "node:assert/strict";
import { calculateBundle, checkStock, filterProducts, parseRamGB, searchProduct } from "../06-shopping-advisor/logic.js";

const names = (r) => r.products.map((p) => p.name);

test("06: parseRamGB", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB("8 gb"), 8);
  assert.equal(parseRamGB(undefined), null);
  assert.equal(parseRamGB("lots"), null);
});

test("06: internal lookup - MacBook Air costs 90,000", () => {
  const r = searchProduct("MacBook Air");
  assert.equal(r.found, true);
  assert.equal(r.product.price, 90000);
  assert.equal(searchProduct("macbook").product.name, "MacBook Air");
  assert.equal(searchProduct("ASUS Vivobook laptop").product.name, "ASUS Vivobook");
});

test("06: unknown product is not found and lists what the store has", () => {
  const r = searchProduct("iPhone 17");
  assert.equal(r.found, false);
  assert.equal(r.availableProducts.length, 6);
});

test("06: laptops <= 60000 includes Dell (inclusive budget) with stock info", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(names(r), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(r.products.find((p) => p.name === "Dell Inspiron").inStock, false);
});

test("06: 16GB within 60000 returns ASUS (in stock) and Dell (out of stock)", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(names(r), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(r.products.filter((p) => p.inStock).map((p) => p.name), ["ASUS Vivobook"]);
});

test("06: RAM requirement excludes accessories; unmet RAM gives no results", () => {
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  assert.equal(filterProducts({ category: "laptop", minRamGB: 64 }).count, 0);
});

test("06: category aliases, unknown category and invalid arguments", () => {
  assert.equal(filterProducts({ category: "Laptops" }).count, 4);
  assert.equal(filterProducts({ category: "tablet" }).knownCategories.length, 2);
  assert.ok(filterProducts({ category: "laptop", maxPrice: -1 }).error);
  assert.ok(filterProducts({ category: "laptop", maxPrice: NaN }).error);
  assert.ok(filterProducts({ category: "laptop", minRamGB: 0 }).error);
});

test("06: stock check", () => {
  assert.equal(checkStock("Dell Inspiron").availability, "OUT_OF_STOCK");
  assert.equal(checkStock("Logitech Mouse").stock, 20);
  assert.equal(checkStock("Nokia 3310").found, false);
});

test("06 bonus: bundle price, stock and budget", () => {
  const ok = calculateBundle([{ productName: "ASUS Vivobook" }, { productName: "Logitech Mouse", quantity: 2 }], 60000);
  assert.equal(ok.total, 58000);
  assert.equal(ok.withinBudget, true);
  assert.equal(ok.remainingBudget, 2000);

  const over = calculateBundle([{ productName: "ASUS Vivobook" }, { productName: "Mechanical Keyboard" }], 58000);
  assert.equal(over.total, 58500);
  assert.equal(over.exceedsBudgetBy, 500);

  assert.deepEqual(calculateBundle([{ productName: "Dell Inspiron" }]).unavailableItems, ["Dell Inspiron"]);
  assert.ok(calculateBundle([{ productName: "Ghost" }]).error);
  assert.ok(calculateBundle([{ productName: "Logitech Mouse", quantity: 0 }]).error);
  assert.ok(calculateBundle([]).error);
});
