import type { Request, Response } from "express";
import { costEstimationSchema } from "../Schemas/costestimation.js";
import { ApiError } from "../utils/ApiError.js";

export const getEstimation = async (req: Request, _res: Response) => {
  const result = costEstimationSchema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
    throw new ApiError(400, "validation failed", errors);
  }
};
