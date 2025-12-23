import express from "express";
import { verifyJWT } from "../Midddlewares/auth.middleware.js";
import { upload } from "../Midddlewares/multer.js";
import {
  createProperty,
  deleteProperty,
  getProperties,
  getPropertyById,
  updateProperty,
} from "../Controllers/property.controller.js";

export const propertyRouter = express.Router();

propertyRouter.get("/", getProperties);
propertyRouter.get("/:id", getPropertyById);
propertyRouter.post("/", verifyJWT, upload.single("image") as any, createProperty);
propertyRouter.put("/:id", verifyJWT, upload.single("image") as any, updateProperty);
propertyRouter.delete("/:id", verifyJWT, deleteProperty);
