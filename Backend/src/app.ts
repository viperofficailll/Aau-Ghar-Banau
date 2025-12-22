import express from "express";
import cors from "cors";
import cookieparser from "cookie-parser";
import { errorHandler } from "./Midddlewares/errorHandler.js";
import { AuthRouter } from "./Routes/auth.routes.js";
import { userRouter } from "./Routes/user.routes.js";

export const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser());

app.use("/api/v1/gharbanau/auth", AuthRouter);
app.use("/api/v1/gharbanau/user", userRouter);
app.use(errorHandler);
