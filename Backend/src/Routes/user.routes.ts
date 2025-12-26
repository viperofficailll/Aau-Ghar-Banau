import express from "express";
import { getProfile, logoutUser, editProfile } from "../Controllers/user.controller.js";
import { verifyJWT } from "../Midddlewares/auth.middleware.js";
import { upload } from "../Midddlewares/multer.js";

export const userRouter = express.Router();
userRouter.get("/getprofile", verifyJWT, getProfile);
userRouter.post("/logout", verifyJWT, logoutUser);
userRouter.put("/edit-profile", verifyJWT, upload.single("image") as any, editProfile);
