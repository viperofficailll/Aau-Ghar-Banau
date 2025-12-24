import express from "express";
import cors from "cors";
import cookieparser from "cookie-parser";
import { errorHandler } from "./Midddlewares/errorHandler.js";
import { AuthRouter } from "./Routes/auth.routes.js";
import { userRouter } from "./Routes/user.routes.js";
import { propertyRouter } from "./Routes/property.routes.js";
import { costEstimator } from "./Routes/costestimation.routes.js";

export const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.use("/api/v1/gharbanau/auth", AuthRouter);
app.use("/api/v1/gharbanau/user", userRouter);
app.use("/api/v1/gharbanau/property", propertyRouter);
app.use("/api/v1/gharbanau/cost-estimation", costEstimator);
app.use(errorHandler);
