import type { Request, Response } from "express";
import { User } from "../Models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const testhandler = (req: Request, res: Response) => {
  res.json("working ");
};

export const logoutUser = async (req: Request, res: Response) => {
  // Clear refresh token from database
  await User.findByIdAndUpdate(
    req.user._id,
    { $set: { refreshToken: undefined } },
    { new: true }
  );

  // Clear cookies
  return res
    .status(200)
    .clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    })
    .clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    })
    .json(new ApiResponse(200, {}, "Logout successful"));
};

export const getProfile = async (req: Request, res: Response) => {
  // req.user is available because of verifyJWT middleware
  return res
    .status(200)
    .json(
      new ApiResponse(200, { user: req.user }, "Profile fetched successfully")
    );
};
