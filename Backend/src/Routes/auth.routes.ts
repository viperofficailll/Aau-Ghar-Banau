import express from "express";
import passport from "passport";
import { testhandler } from "../Controllers/user.controller.js";
import { upload } from "../Midddlewares/multer.js";
import {
  googleCallback,
  loginuser,
  registeruser,
} from "../Controllers/auth.controller.js";

export const AuthRouter = express.Router();

AuthRouter.post("/test", testhandler);
AuthRouter.post("/register", upload.single("image") as any, registeruser);
AuthRouter.post("/login", loginuser);

// Start Google OAuth
AuthRouter.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

// Google OAuth callback
AuthRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL || "http://localhost:3000"}/auth?error=auth_failed`,
  }),
  googleCallback,
);
