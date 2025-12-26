import { type NextFunction, type Request, type Response } from "express";
import { ApiError } from "../utils/ApiError.js";
import { httpStatusCodes } from "../utils/HttpCodes.js";

/**
 * Enhanced Global Error Handling Middleware for Express
 */
export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  let statusCode: number = httpStatusCodes.INTERNAL_SERVER_ERROR;
  let message = "Something went wrong";
  let errors: any[] = [];
  let isOperational = false;

  // Check if error is an instance of our custom ApiError
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors || [];
    isOperational = err.isOperational;
  } else {
    // Handle specific error types
    if (err.name === "ValidationError") {
      // Mongoose validation error
      statusCode = httpStatusCodes.UNPROCESSABLE_ENTITY;
      message = "Validation failed";
      errors = Object.values((err as any).errors).map((error: any) => ({
        field: error.path,
        message: error.message,
      }));
      isOperational = true;
    } else if (err.name === "CastError") {
      // Mongoose cast error (invalid ObjectId)
      statusCode = httpStatusCodes.BAD_REQUEST;
      message = "Invalid resource ID";
      isOperational = true;
    } else if ((err as any).code === 11000) {
      // MongoDB duplicate key error
      statusCode = httpStatusCodes.CONFLICT;
      message = "Resource already exists";
      const field = Object.keys((err as any).keyValue)[0];
      errors = [{ field, message: `${field} already exists` }];
      isOperational = true;
    } else if (err.name === "JsonWebTokenError") {
      // JWT error
      statusCode = httpStatusCodes.UNAUTHORIZED;
      message = "Invalid authentication token";
      isOperational = true;
    } else if (err.name === "TokenExpiredError") {
      // JWT expired error
      statusCode = httpStatusCodes.UNAUTHORIZED;
      message = "Authentication token expired";
      isOperational = true;
    } else if (err.name === "MulterError") {
      // Multer file upload error
      statusCode = httpStatusCodes.BAD_REQUEST;
      if ((err as any).code === "LIMIT_FILE_SIZE") {
        statusCode = httpStatusCodes.PAYLOAD_TOO_LARGE;
        message = "File size too large";
      } else if ((err as any).code === "LIMIT_FILE_COUNT") {
        message = "Too many files uploaded";
      } else if ((err as any).code === "LIMIT_UNEXPECTED_FILE") {
        message = "Unexpected file field";
      } else {
        message = "File upload error";
      }
      isOperational = true;
    } else if ((err as any).code === "ECONNREFUSED") {
      // Database connection error
      statusCode = httpStatusCodes.SERVICE_UNAVAILABLE;
      message = "Database connection failed";
      isOperational = false;
    } else if ((err as any).code === "ETIMEDOUT") {
      // Request timeout
      statusCode = httpStatusCodes.REQUEST_TIMEOUT;
      message = "Request timeout";
      isOperational = true;
    } else {
      // Generic error
      message = err.message || "Internal server error";
      isOperational = false;
    }
  }

  // Log error details for debugging
  const logLevel = isOperational ? "warn" : "error";
  console[logLevel](`[${logLevel.toUpperCase()}] ${req.method} ${req.path}`, {
    message: err.message,
    statusCode,
    stack: err.stack,
    userId: (req as any).user?._id,
    timestamp: new Date().toISOString(),
    userAgent: req.get("User-Agent"),
    ip: req.ip,
  });

  // Don't expose sensitive error details in production
  const isDevelopment = process.env.NODE_ENV === "development";
  
  // Prepare response
  const errorResponse: any = {
    success: false,
    statusCode,
    message: isDevelopment || isOperational ? message : "Something went wrong",
    errors: isDevelopment || isOperational ? errors : [],
  };

  // Add stack trace only in development
  if (isDevelopment) {
    errorResponse.stack = err.stack;
  }

  // Add request ID for tracking (if available)
  if ((req as any).requestId) {
    errorResponse.requestId = (req as any).requestId;
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};

/**
 * Middleware to handle 404 errors for undefined routes
 */
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  const error = new ApiError(
    httpStatusCodes.NOT_FOUND,
    `Route ${req.originalUrl} not found`
  );
  next(error);
};

/**
 * Middleware to handle async errors
 */
export const asyncErrorHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
