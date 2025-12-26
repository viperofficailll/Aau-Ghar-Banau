import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../Models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    try {
      // 1. Get token from cookies or Authorization header
      const token =
        req.cookies?.accessToken ||
        req.header("Authorization")?.replace("Bearer ", "");

      if (!token) {
        throw new ApiError(401, "Unauthorized - No token provided");
      }

      // 2. Verify token
      const secret = process.env.ACCESS_TOKEN_SECRET;

      if (!secret) {
        throw new ApiError(500, "Server configuration error");
      }

      const decoded = jwt.verify(token, secret) as {
        _id: string;
        email: string;
        username: string;
      };

      // 3. Find user from decoded token
      const user = await User.findById(decoded._id).select(
        "-password -refreshToken"
      );

      if (!user) {
        throw new ApiError(401, "Invalid access token");
      }

      // 4. Attach user to request object
      req.user = user;

      // 5. Continue to next middleware/controller
      next();
    } catch (error: any) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiError(401, "Invalid token");
      }
      if (error instanceof jwt.TokenExpiredError) {
        throw new ApiError(401, "Token expired");
      }
      throw error;
    }
  }
);
