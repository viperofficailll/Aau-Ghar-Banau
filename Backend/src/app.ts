import express from "express";
import cors from "cors";
import cookieparser from "cookie-parser";
import passport from "./config/passport.js";
import { errorHandler, notFoundHandler } from "./Midddlewares/errorHandler.js";
import { AuthRouter } from "./Routes/auth.routes.js";
import { userRouter } from "./Routes/user.routes.js";
import { propertyRouter } from "./Routes/property.routes.js";
import { costEstimator } from "./Routes/costestimation.routes.js";

export const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://localhost:3003",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieparser());

// Initialize Passport
app.use(passport.initialize());

// Request timeout middleware
app.use((req, _res, next) => {
  // Set timeout for all requests (30 seconds)
  req.setTimeout(30000, () => {
    const error = new Error("Request timeout");
    (error as any).code = "ETIMEDOUT";
    next(error);
  });
  next();
});

// Request ID middleware for tracking
app.use((req, _res, next) => {
  (req as any).requestId = Math.random().toString(36).substring(2, 15);
  next();
});

// Routes
app.use("/api/v1/gharbanau/auth", AuthRouter);
app.use("/api/v1/gharbanau/user", userRouter);
app.use("/api/v1/gharbanau/property", propertyRouter);
app.use("/api/v1/gharbanau/cost-estimation", costEstimator);

// Handle 404 errors for undefined routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);
