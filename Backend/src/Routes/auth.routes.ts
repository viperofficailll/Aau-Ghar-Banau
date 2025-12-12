import express from "express";
import {
  loginHandeler,
  RegisterHandeler,
} from "../Controllers/auth.controller.js";

export const authrouter = express.Router();
authrouter.post("/login", loginHandeler);
authrouter.post("/register", RegisterHandeler);
