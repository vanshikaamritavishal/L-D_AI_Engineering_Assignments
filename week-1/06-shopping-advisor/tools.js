import { tool } from "langchain";
import { z } from "zod";
import { calculateBundle, checkStock, filterProducts, searchProduct } from "./logic.js";

const log = (name, args) => console.log(`[tool] ${name} ${JSON.stringify(args)}`);

export const searchProductTool = tool(
  async ({ productName }) => {
    log("search_product", { productName });
    return JSON.stringify(searchProduct(productName));
  },
  {
    name: "search_product",
    description:
      "Look up ONE specific product in the STORE catalogue by name and return its store price, stock and specs. Use for questions like 'price of MacBook Air'.",
    schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. MacBook Air") }),
  }
);

export const filterProductsTool = tool(
  async (args) => {
    log("filter_products", args);
    return JSON.stringify(filterProducts(args));
  },
  {
    name: "filter_products",
    description:
      "List STORE products in a category (laptop, accessories), optionally limited by a maximum price (inclusive, INR) and a minimum RAM in GB. Returns every match INCLUDING stock levels, so out-of-stock items can appear.",
    schema: z.object({
      category: z.string().min(1).describe("Category such as laptop or accessories"),
      maxPrice: z.number().finite().nonnegative().optional().describe("Maximum price in INR, inclusive"),
      minRamGB: z.number().finite().positive().optional().describe("Minimum RAM in GB as a number, e.g. 16"),
    }),
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    log("check_stock", { productName });
    return JSON.stringify(checkStock(productName));
  },
  {
    name: "check_stock",
    description: "Check whether ONE specific STORE product is currently in stock.",
    schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. Dell Inspiron") }),
  }
);

export const calculateBundleTool = tool(
  async (args) => {
    log("calculate_bundle", args);
    return JSON.stringify(calculateBundle(args.items, args.budget));
  },
  {
    name: "calculate_bundle",
    description:
      "Calculate the exact combined STORE price of several products (with quantities), check stock for each, and optionally compare with a budget. Use this instead of adding prices yourself.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().min(1).describe("Product name"),
            quantity: z.number().int().positive().optional().describe("Quantity, defaults to 1"),
          })
        )
        .min(1),
      budget: z.number().finite().nonnegative().optional().describe("Optional total budget in INR"),
    }),
  }
);
