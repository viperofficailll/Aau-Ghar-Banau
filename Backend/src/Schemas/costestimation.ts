import z from "zod";

export const costEstimationSchema = z.object({
  length: z.number(),
  breadth: z.number(),
  noofpillars: z.number(),
  heightofeachfloor: z.number(),
  nooffloors: z.number(),
});

