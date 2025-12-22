import express from "express";
import { testhandler } from "../Controllers/user.controller.js";
import { upload } from "../Midddlewares/multer.js";
import { loginuser, registeruser } from "../Controllers/auth.controller.js";

export const AuthRouter = express.Router();

AuthRouter.post("/test", testhandler);
AuthRouter.post("/register", upload.single("image") as any, registeruser);
AuthRouter.post("/login", loginuser);
