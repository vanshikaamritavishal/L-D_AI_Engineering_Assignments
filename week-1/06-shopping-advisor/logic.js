
import { CURRENCY, products as defaultProducts } from "./data.js";

const normalize = (text) => String(text ?? "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

const CATEGORY_ALIASES = { laptops: "laptop", accessory: "accessories", accessorie: "accessories" };
export const normalizeCategory = (category) => {
  const key = normalize(category);
  return CATEGORY_ALIASES[key] ?? key;
};

export function parseRamGB(ram) {
  if (typeof ram !== "string") return null;
  const match = ram.trim().match(/^(\d+(?:\.\d+)?)\s*gb$/i);
  return match ? Number(match[1]) : null;
}

export function toPublic(product) {
  const result = {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    currency: CURRENCY,
    stock: product.stock,
    inStock: product.stock > 0,
  };
  if (product.ram) result.ram = product.ram;
  return result;
}

export function findProducts(query, catalogue = defaultProducts) {
  const q = normalize(query);
  if (!q) return [];
  const exact = catalogue.filter((p) => normalize(p.name) === q);
  if (exact.length) return exact;
  const tokens = q.split(" ");
  return catalogue.filter((p) => {
    const name = normalize(p.name);
    const nameTokens = name.split(" ");
    return name.includes(q) || q.includes(name) || tokens.every((t) => nameTokens.includes(t));
  });
}

export function searchProduct(productName, catalogue = defaultProducts) {
  const matches = findProducts(productName, catalogue);
  if (matches.length === 0) {
    return {
      found: false,
      message: "No product with that name exists in the store catalogue.",
      availableProducts: catalogue.map((p) => p.name),
    };
  }
  if (matches.length > 1) {
    return {
      found: false,
      ambiguous: true,
      message: "More than one product matches this name. Ask the user which one they mean.",
      matches: matches.map(toPublic),
    };
  }
  return { found: true, product: toPublic(matches[0]) };
}

export function checkStock(productName, catalogue = defaultProducts) {
  const matches = findProducts(productName, catalogue);
  if (matches.length === 0) {
    return { found: false, message: "No product with that name exists in the store catalogue." };
  }
  if (matches.length > 1) {
    return { found: false, ambiguous: true, message: "More than one product matches.", matches: matches.map((p) => p.name) };
  }
  const p = matches[0];
  return {
    found: true,
    name: p.name,
    stock: p.stock,
    inStock: p.stock > 0,
    availability: p.stock > 0 ? "IN_STOCK" : "OUT_OF_STOCK",
  };
}

/** maxPrice is inclusive. Out-of-stock items are returned (with stock info), not hidden. */
export function filterProducts({ category, maxPrice, minRamGB } = {}, catalogue = defaultProducts) {
  if (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    return { error: "maxPrice must be a non-negative finite number." };
  }
  if (minRamGB !== undefined && (!Number.isFinite(minRamGB) || minRamGB <= 0)) {
    return { error: "minRamGB must be a positive finite number." };
  }
  const key = normalizeCategory(category);
  const matches = catalogue
    .filter((p) => p.category === key)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice)
    .filter((p) => {
      if (minRamGB === undefined) return true;
      const ram = parseRamGB(p.ram);
      return ram !== null && ram >= minRamGB; 
    })
    .sort((a, b) => a.price - b.price)
    .map(toPublic);

  const result = { filters: { category: key, maxPrice, minRamGB }, count: matches.length, products: matches };
  if (!catalogue.some((p) => p.category === key)) {
    result.message = "No such category in the catalogue.";
    result.knownCategories = [...new Set(catalogue.map((p) => p.category))];
  }
  return result;
}


export function calculateBundle(items, budget, catalogue = defaultProducts) {
  if (!Array.isArray(items) || items.length === 0) return { error: "items must be a non-empty array." };
  if (budget !== undefined && (!Number.isFinite(budget) || budget < 0)) {
    return { error: "budget must be a non-negative finite number." };
  }

  const lines = [];
  const problems = [];
  for (const item of items) {
    const quantity = item?.quantity ?? 1;
    if (!Number.isInteger(quantity) || quantity < 1) {
      problems.push(`Invalid quantity for "${item?.productName}".`);
      continue;
    }
    const matches = findProducts(item?.productName, catalogue);
    if (matches.length !== 1) {
      problems.push(
        matches.length === 0
          ? `"${item?.productName}" was not found in the catalogue.`
          : `"${item?.productName}" is ambiguous (${matches.map((m) => m.name).join(", ")}).`
      );
      continue;
    }
    const p = matches[0];
    lines.push({
      name: p.name,
      unitPrice: p.price,
      quantity,
      lineTotal: p.price * quantity,
      availableStock: p.stock,
      canFulfil: p.stock >= quantity,
    });
  }
  if (problems.length) return { error: "Some items could not be resolved.", problems };

  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const result = {
    currency: CURRENCY,
    lines,
    total,
    allItemsAvailable: lines.every((l) => l.canFulfil),
    unavailableItems: lines.filter((l) => !l.canFulfil).map((l) => l.name),
  };
  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    result.remainingBudget = budget - total;
    result.exceedsBudgetBy = Math.max(0, total - budget);
  }
  return result;
}
