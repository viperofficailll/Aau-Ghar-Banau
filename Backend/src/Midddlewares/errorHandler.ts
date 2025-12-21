import { type NextFunction, type Request, type Response } from "express";
import { ApiError } from "../utils/ApiError.js";
import { httpStatusCodes } from "../utils/HttpCodes.js";

/**
 * Global Error Handling Middleware for Express
 */
export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode: number = httpStatusCodes.INTERNAL_SERVER_ERROR;
  let message = "Something went wrong";
  let errors: any[] = [];

  // Check if error is an instance of our custom ApiError
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors || [];
  } else {
    // If it's a generic Error (like a syntax error or DB crash)
    message = err.message;
  }

  // Log the error for the developer
  console.error(`[ERROR] ${req.method} ${req.path} >> ${message}`);

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    // Only show stack trace in development mode
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};
