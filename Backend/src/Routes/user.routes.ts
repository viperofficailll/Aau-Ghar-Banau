import express from "express";
import { getProfile, logoutUser } from "../Controllers/user.controller.js";
import { verifyJWT } from "../Midddlewares/auth.middleware.js";

export const userRouter = express.Router();
userRouter.get("/getprofile", verifyJWT, getProfile);
userRouter.post("/logout", verifyJWT, logoutUser);
