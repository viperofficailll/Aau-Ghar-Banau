import type { Request, Response } from "express";
import { User } from "../Models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { registerSchema } from "../Schemas/registerSchema.js";
import { loginSchema } from "../Schemas/loginSchema.js";
import bcrypt from "bcryptjs";

export const googleCallback = async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    console.log(req.user);

    console.log("Google callback triggered");
    console.log("User:", user);

    if (!user) {
      console.error("No user found in request");
      return res.status(401).json({ success: false, message: "No user found" });
    }

    // Generate tokens using the same model methods as local auth
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to database (consistent with local auth)
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Get user without sensitive fields
    const loggedInUser = await User.findById(user._id).select(
      "-password -refreshToken",
    );
    // Add null check for loggedInUser
    if (!loggedInUser) {
      console.error("Failed to retrieve user after authentication");
      const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
      return res.redirect(`${frontendUrl}/auth/callback?error=user_not_found`);
    }

    // Create user data for frontend
    const userData = {
      id: loggedInUser._id,
      email: loggedInUser.email,
      username: loggedInUser.username,
      name: loggedInUser.username,
      picture: loggedInUser.image,
      googleId: loggedInUser.googleId,
      accessToken: accessToken, // Include access token for frontend
    };

    console.log("Generated tokens");
    console.log("User data:", userData);

    // Set cookies (same as local auth)
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Redirect to frontend auth callback with user data and success indicator
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const redirectUrl = `${frontendUrl}/auth/callback?success=true&user=${encodeURIComponent(JSON.stringify(userData))}`;

    console.log("Frontend URL:", frontendUrl);
    console.log("Redirect URL:", redirectUrl);
    console.log("Attempting redirect...");

    res.redirect(redirectUrl);
  } catch (error) {
    console.error("Error in googleCallback:", error);

    // Redirect to frontend with error
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    res.redirect(`${frontendUrl}/auth/callback?error=auth_failed`);
  }
};

export const registeruser = async (req: Request, res: Response) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));

    throw new ApiError(400, "Validation failed", errors);
  }

  const { username, email, password, phoneNumber } = result.data;

  // 2. Check if user already exists (do this BEFORE uploading image)
  const existingUser = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
  });

  if (existingUser) {
    throw new ApiError(409, "User with email or username already exists");
  }

  // 3. Check if image file is uploaded
  const imageLocalPath = req.file?.path;

  if (!imageLocalPath) {
    throw new ApiError(400, "Image file is required");
  }

  // 4. Upload image to Cloudinary or use local path as fallback
  let imageUrl = imageLocalPath;
  
  // Check if Cloudinary is configured
  const isCloudinaryConfigured = 
    process.env.CLOUDINARY_CLOUD_NAME && 
    process.env.CLOUDINARY_API_KEY && 
    process.env.CLOUDINARY_API_SECRET;

  if (isCloudinaryConfigured) {
    const uploadedImage = await uploadOnCloudinary(imageLocalPath);

    if (!uploadedImage || !uploadedImage.url) {
      throw new ApiError(500, "Failed to upload image");
    }
    
    imageUrl = uploadedImage.url;
  } else {
    // For local development without Cloudinary, use a placeholder
    console.warn("⚠️ Cloudinary not configured. Using placeholder image.");
    imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&size=200&background=random`;
    
    // Clean up the local file
    const fs = await import('fs');
    if (fs.existsSync(imageLocalPath)) {
      fs.unlinkSync(imageLocalPath);
    }
  }

  // 5. Create user
  const user = await User.create({
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password: password,
    phoneNumber: phoneNumber,
    image: imageUrl,
  });

  // 6. Get user without sensitive fields
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering user");
  }

  // 7. Send success response
  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user: createdUser },
        "User registered successfully",
      ),
    );
};

export const loginuser = async (req: Request, res: Response) => {
  // 1. Validate input
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
    throw new ApiError(400, "Validation failed", errors);
  }

  const { email, password } = result.data;

  // 2. Find user by email
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  // 3. Compare password using bcrypt
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid password");
  }

  // 4. Generate tokens using model methods
  const accessToken = (user as any).generateAccessToken();
  const refreshToken = (user as any).generateRefreshToken();

  // 5. Save refresh token to database
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // 6. Get user without sensitive fields
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  // 7. Send response with cookies
  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    })
    .cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken },
        "Login successful",
      ),
    );
};
