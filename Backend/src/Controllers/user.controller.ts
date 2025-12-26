import type { NextFunction, Request, Response } from "express";
import { User, type IUser } from "../Models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { httpStatusCodes } from "../utils/HttpCodes.js";
import {
  uploadOnCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";

export const testhandler = (req: Request, res: Response) => {
  res.json("working ");
};

export const logoutUser = async (req: Request, res: Response) => {
  try {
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
  } catch (error) {
    console.error("Logout error:", error);
    throw ApiError.serverError("Failed to logout user");
  }
};

/**
 * Interface for profile update request body
 */
interface EditProfileBody {
  username?: string;
  email?: string;
  phoneNumber?: string;
  currentPassword?: string;
  newPassword?: string;
}

/**
 * Validates phone number format
 */
const isValidPhoneNumber = (phone: string): boolean => {
  return /^\d{10}$/.test(phone);
};

/**
 * Validates email format
 */
const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Edit user profile with comprehensive error handling
 * @route PUT /api/users/profile
 * @access Private
 */
export const editProfile = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Check if user is authenticated
      if (!req.user?._id) {
        throw ApiError.unauthorized("Authentication required to edit profile");
      }

      // Find the user with error handling
      let userToEdit: IUser | null;
      try {
        userToEdit = await User.findById(req.user._id);
      } catch (dbError) {
        console.error("Database error finding user:", dbError);
        throw ApiError.serviceUnavailable("Database temporarily unavailable. Please try again later.");
      }

      if (!userToEdit) {
        throw ApiError.notFound("User account not found");
      }

      // Extract fields from request body
      const {
        username,
        email,
        phoneNumber,
        currentPassword,
        newPassword,
      }: EditProfileBody = req.body;

      // Array to collect validation errors
      const validationErrors: Array<{ field: string; message: string }> = [];

      // Validate and update username
      if (username !== undefined) {
        if (!username.trim()) {
          validationErrors.push({
            field: "username",
            message: "Username cannot be empty",
          });
        } else if (username.length < 5) {
          validationErrors.push({
            field: "username",
            message: "Username must be at least 5 characters long",
          });
        } else if (username !== userToEdit.username) {
          try {
            // Check if username is already taken
            const existingUser = await User.findOne({
              username: username.toLowerCase(),
              _id: { $ne: req.user._id },
            });

            if (existingUser) {
              validationErrors.push({
                field: "username",
                message: "Username is already taken",
              });
            } else {
              userToEdit.username = username.toLowerCase().trim();
            }
          } catch (dbError) {
            console.error("Database error checking username uniqueness:", dbError);
            throw ApiError.serviceUnavailable("Unable to validate username. Please try again later.");
          }
        }
      }

      // Validate and update email
      if (email !== undefined) {
        if (!email.trim()) {
          validationErrors.push({
            field: "email",
            message: "Email cannot be empty",
          });
        } else if (!isValidEmail(email)) {
          validationErrors.push({
            field: "email",
            message: "Invalid email format",
          });
        } else if (email !== userToEdit.email) {
          try {
            // Check if email is already taken
            const existingUser = await User.findOne({
              email: email.toLowerCase(),
              _id: { $ne: req.user._id },
            });

            if (existingUser) {
              validationErrors.push({
                field: "email",
                message: "Email is already registered",
              });
            } else {
              userToEdit.email = email.toLowerCase().trim();
            }
          } catch (dbError) {
            console.error("Database error checking email uniqueness:", dbError);
            throw ApiError.serviceUnavailable("Unable to validate email. Please try again later.");
          }
        }
      }

      // Validate and update phone number
      if (phoneNumber !== undefined) {
        if (!phoneNumber.trim()) {
          validationErrors.push({
            field: "phoneNumber",
            message: "Phone number cannot be empty",
          });
        } else if (!isValidPhoneNumber(phoneNumber)) {
          validationErrors.push({
            field: "phoneNumber",
            message: "Phone number must be exactly 10 digits",
          });
        } else {
          userToEdit.phoneNumber = phoneNumber.trim();
        }
      }

      // Handle password change with enhanced error handling
      if (newPassword) {
        // Current password is required to change password
        if (!currentPassword) {
          validationErrors.push({
            field: "currentPassword",
            message: "Current password is required to set a new password",
          });
        } else {
          try {
            // Verify current password
            const isPasswordCorrect = await userToEdit.comparePassword(currentPassword);

            if (!isPasswordCorrect) {
              validationErrors.push({
                field: "currentPassword",
                message: "Current password is incorrect",
              });
            } else {
              // Validate new password strength
              if (newPassword.length < 8) {
                validationErrors.push({
                  field: "newPassword",
                  message: "New password must be at least 8 characters long",
                });
              } else if (newPassword === currentPassword) {
                validationErrors.push({
                  field: "newPassword",
                  message: "New password must be different from current password",
                });
              } else {
                userToEdit.password = newPassword;
              }
            }
          } catch (passwordError) {
            console.error("Password comparison error:", passwordError);
            throw ApiError.serverError("Unable to verify current password. Please try again.");
          }
        }
      }

      // Handle profile image upload with comprehensive error handling
      if (req.file) {
        try {
          // Validate file size (handled by multer, but double-check)
          const maxSize = 5 * 1024 * 1024; // 5MB
          if (req.file.size > maxSize) {
            validationErrors.push({
              field: "image",
              message: "Image file size must be less than 5MB",
            });
          } else {
            // Delete old image from cloudinary if it's not the default placeholder
            if (
              userToEdit.image &&
              !userToEdit.image.includes("placeholder") &&
              !userToEdit.image.includes("via.placeholder.com")
            ) {
              try {
                await deleteFromCloudinary(userToEdit.image);
              } catch (deleteError) {
                console.warn("Failed to delete old image from Cloudinary:", deleteError);
                // Don't fail the entire operation if old image deletion fails
              }
            }

            // Upload new image with timeout handling
            const uploadResult = await Promise.race([
              uploadOnCloudinary(req.file.path),
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error("Upload timeout")), 30000)
              )
            ]);

            if (!uploadResult) {
              validationErrors.push({
                field: "image",
                message: "Failed to upload image. Please try again.",
              });
            } else {
              userToEdit.image = (uploadResult as any).secure_url;
            }
          }
        } catch (uploadError: any) {
          console.error("Image upload error:", uploadError);
          
          if (uploadError.message === "Upload timeout") {
            validationErrors.push({
              field: "image",
              message: "Image upload timed out. Please try again with a smaller file.",
            });
          } else if (uploadError.http_code === 413) {
            validationErrors.push({
              field: "image",
              message: "Image file is too large. Please use a smaller file.",
            });
          } else if (uploadError.http_code === 507) {
            throw ApiError.insufficientStorage("Storage space full. Please try again later.");
          } else {
            validationErrors.push({
              field: "image",
              message: "Error processing image upload. Please try again.",
            });
          }
        }
      }

      // If there are validation errors, throw them
      if (validationErrors.length > 0) {
        throw ApiError.validationError("Validation failed", validationErrors);
      }

      // Check if any changes were made
      if (!userToEdit.isModified()) {
        throw ApiError.badRequest("No changes detected");
      }

      // Save the updated user with error handling
      try {
        await userToEdit.save();
      } catch (saveError: any) {
        console.error("Database save error:", saveError);
        
        if (saveError.name === "ValidationError") {
          throw ApiError.validationError("Data validation failed", 
            Object.values(saveError.errors).map((err: any) => ({
              field: err.path,
              message: err.message,
            }))
          );
        } else if (saveError.code === 11000) {
          // Duplicate key error
          const field = Object.keys(saveError.keyValue)[0];
          throw ApiError.conflict(`${field} already exists`);
        } else {
          throw ApiError.serviceUnavailable("Unable to save changes. Please try again later.");
        }
      }

      // Remove sensitive data before sending response
      const updatedUser = {
        _id: userToEdit._id,
        username: userToEdit.username,
        email: userToEdit.email,
        phoneNumber: userToEdit.phoneNumber,
        image: userToEdit.image,
        createdAt: userToEdit.createdAt,
        updatedAt: userToEdit.updatedAt,
      };

      return ApiResponse.ok({ user: updatedUser }, "Profile updated successfully").send(res);

    } catch (error) {
      // If it's already an ApiError, just pass it through
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Handle unexpected errors
      console.error("Unexpected error in editProfile:", error);
      throw ApiError.serverError("An unexpected error occurred while updating profile");
    }
  }
);

/**
 * Get current user profile with enhanced error handling
 * @route GET /api/users/profile
 * @access Private
 */
export const getProfile = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?._id) {
        throw ApiError.unauthorized("Authentication required to access profile");
      }

      let user: IUser | null;
      try {
        user = await User.findById(req.user._id).select("-password -refreshToken");
      } catch (dbError) {
        console.error("Database error fetching user profile:", dbError);
        throw ApiError.serviceUnavailable("Database temporarily unavailable. Please try again later.");
      }

      if (!user) {
        throw ApiError.notFound("User profile not found");
      }

      return ApiResponse.ok({ user }, "Profile fetched successfully").send(res);

    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error("Unexpected error in getProfile:", error);
      throw ApiError.serverError("An unexpected error occurred while fetching profile");
    }
  }
);

/**
 * Delete user account with enhanced error handling
 * @route DELETE /api/users/profile
 * @access Private
 */
export const deleteProfile = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?._id) {
        throw ApiError.unauthorized("Authentication required to delete account");
      }

      const { password } = req.body;

      if (!password) {
        throw ApiError.badRequest("Password is required to delete account");
      }

      let user: IUser | null;
      try {
        user = await User.findById(req.user._id);
      } catch (dbError) {
        console.error("Database error finding user for deletion:", dbError);
        throw ApiError.serviceUnavailable("Database temporarily unavailable. Please try again later.");
      }

      if (!user) {
        throw ApiError.notFound("User account not found");
      }

      // Verify password before deletion
      try {
        const isPasswordCorrect = await user.comparePassword(password);

        if (!isPasswordCorrect) {
          throw ApiError.unauthorized("Incorrect password");
        }
      } catch (passwordError) {
        console.error("Password verification error:", passwordError);
        throw ApiError.serverError("Unable to verify password. Please try again.");
      }

      // Delete user's image from cloudinary if not default
      if (user.image && !user.image.includes("placeholder")) {
        try {
          await deleteFromCloudinary(user.image);
        } catch (deleteError) {
          console.warn("Failed to delete user image from Cloudinary:", deleteError);
          // Don't fail the entire operation if image deletion fails
        }
      }

      // Delete user
      try {
        await User.findByIdAndDelete(req.user._id);
      } catch (deleteError) {
        console.error("Database error deleting user:", deleteError);
        throw ApiError.serviceUnavailable("Unable to delete account. Please try again later.");
      }

      return ApiResponse.ok(null, "Account deleted successfully").send(res);

    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error("Unexpected error in deleteProfile:", error);
      throw ApiError.serverError("An unexpected error occurred while deleting account");
    }
  }
);