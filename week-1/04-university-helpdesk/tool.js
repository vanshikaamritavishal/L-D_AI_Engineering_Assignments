import { tool } from "langchain";
import { z } from "zod";
import { lookupUniversityInformation } from "./lookup.js";

export const getUniversityInformation = tool(
  async ({ topic }) => {
    console.log(`[tool] get_university_information topic="${topic}"`);
    return JSON.stringify(lookupUniversityInformation(topic));
  },
  {
    name: "get_university_information",
    description:
      "Look up official university information for ONE topic (attendance, examination, fees, library, assignments, scholarship). Returns the matching policy or a not-found result. Call once per topic.",
    schema: z.object({
      topic: z
        .string()
        .min(1)
        .describe("A single topic keyword such as attendance, examination, fees, library, assignments or scholarship"),
    }),
  }
);
