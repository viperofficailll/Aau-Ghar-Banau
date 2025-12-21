import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import { httpStatusCodes } from "../utils/HttpCodes.js";

export const dbconn = async (): Promise<void> => {
  try {
    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
      throw new ApiError(
        httpStatusCodes.INTERNAL_SERVER_ERROR,
        "MONGO_URI is not defined in environment variables"
      );
    }

    // Fixed the string interpolation and trailing quote error
    const conn = await mongoose.connect(`${MONGO_URI}/AAU-GHAR-BANAU`);

    console.log(`Database connected successfully: ${conn.connection.host}`);
  } catch (error) {
    // In TS, we cast 'error' to 'Error' to access the .message property
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    console.error(`MongoDB connection error: ${errorMessage}`);

    // Usually, you want to throw the error or exit the process if the DB fails
    throw new ApiError(
      httpStatusCodes.INTERNAL_SERVER_ERROR,
      `Database connection failed: ${errorMessage}`
    );
  }
};
