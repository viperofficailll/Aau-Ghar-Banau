import type { Request, Response } from "express";
import { Property } from "../Models/property.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { httpStatusCodes } from "../utils/HttpCodes.js";

const parseFeatures = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value))
    return value.map((f) => String(f).trim()).filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);
  }
  return [];
};

export const createProperty = asyncHandler(
  async (req: Request, res: Response) => {
    if (!(req.user as any)?._id) {
      throw new ApiError(
        httpStatusCodes.UNAUTHORIZED,
        "Authentication required"
      );
    }

    const {
      title,
      description = "",
      price,
      type,
      lat,
      lng,
      features,
      contact,
      ownerName,
      ownerEmail = "",
    } = req.body;

    const numericPrice = Number(price);
    const numericLat = Number(lat);
    const numericLng = Number(lng);

    if (
      !title ||
      price === undefined ||
      !type ||
      lat === undefined ||
      lng === undefined ||
      !contact ||
      !ownerName
    ) {
      throw new ApiError(
        httpStatusCodes.BAD_REQUEST,
        "Missing required fields"
      );
    }

    if (
      Number.isNaN(numericPrice) ||
      Number.isNaN(numericLat) ||
      Number.isNaN(numericLng)
    ) {
      throw new ApiError(
        httpStatusCodes.BAD_REQUEST,
        "Latitude, longitude and price must be valid numbers"
      );
    }

    const parsedFeatures = parseFeatures(features);
    let imageUrl = "";

    if (req.file?.path) {
      const uploaded = await uploadOnCloudinary(req.file.path);
      if (!uploaded?.url) {
        throw new ApiError(
          httpStatusCodes.INTERNAL_SERVER_ERROR,
          "Failed to upload image"
        );
      }
      imageUrl = uploaded.url;
    }

    const property = await Property.create({
      title,
      description,
      price: numericPrice,
      type,
      lat: numericLat,
      lng: numericLng,
      features: parsedFeatures,
      contact,
      ownerName,
      ownerEmail,
      image: imageUrl,
      createdBy: (req.user as any)._id,
    });

    return res
      .status(201)
      .json(
        new ApiResponse(201, { property }, "Property created successfully")
      );
  }
);

export const getProperties = asyncHandler(
  async (_req: Request, res: Response) => {
    const properties = await Property.find().sort({ createdAt: -1 });
    return res
      .status(200)
      .json(
        new ApiResponse(200, { properties }, "Properties fetched successfully")
      );
  }
);

export const getPropertyById = asyncHandler(
  async (req: Request, res: Response) => {
    const property = await Property.findById(req.params.id);
    if (!property) {
      throw new ApiError(httpStatusCodes.NOT_FOUND, "Property not found");
    }
    return res
      .status(200)
      .json(
        new ApiResponse(200, { property }, "Property fetched successfully")
      );
  }
);

export const updateProperty = asyncHandler(
  async (req: Request, res: Response) => {
    if (!(req.user as any)?._id) {
      throw new ApiError(401, "Authentication required");
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      throw new ApiError(httpStatusCodes.NOT_FOUND, "Property not found");
    }

    if (property.createdBy.toString() !== (req.user as any)._id.toString()) {
      throw new ApiError(
        httpStatusCodes.FORBIDDEN,
        "You are not allowed to update this property"
      );
    }

    const {
      title,
      description,
      price,
      type,
      lat,
      lng,
      features,
      contact,
      ownerName,
      ownerEmail,
    } = req.body;

    const updates: Record<string, unknown> = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice)) {
        throw new ApiError(
          httpStatusCodes.BAD_REQUEST,
          "Price must be a valid number"
        );
      }
      updates.price = numericPrice;
    }
    if (type !== undefined) updates.type = type;
    if (lat !== undefined) {
      const numericLat = Number(lat);
      if (Number.isNaN(numericLat)) {
        throw new ApiError(
          httpStatusCodes.BAD_REQUEST,
          "Latitude must be a valid number"
        );
      }
      updates.lat = numericLat;
    }
    if (lng !== undefined) {
      const numericLng = Number(lng);
      if (Number.isNaN(numericLng)) {
        throw new ApiError(httpStatusCodes.BAD_REQUEST, "Longitude must be a valid number");
      }
      updates.lng = numericLng;
    }
    if (contact !== undefined) updates.contact = contact;
    if (ownerName !== undefined) updates.ownerName = ownerName;
    if (ownerEmail !== undefined) updates.ownerEmail = ownerEmail;
    if (features !== undefined) updates.features = parseFeatures(features);

    if (req.file?.path) {
      const uploaded = await uploadOnCloudinary(req.file.path);
      if (!uploaded?.url) {
        throw new ApiError(500, "Failed to upload image");
      }
      updates.image = uploaded.url;
    }

    const updated = await Property.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          httpStatusCodes.OK,
          { property: updated },
          "Property updated successfully"
        )
      );
  }
);

export const deleteProperty = asyncHandler(
  async (req: Request, res: Response) => {
    if (!(req.user as any)?._id) {
      throw new ApiError(
        httpStatusCodes.UNAUTHORIZED,
        "Authentication required"
      );
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      throw new ApiError(httpStatusCodes.NOT_FOUND, "Property not found");
    }

    if (property.createdBy.toString() !== (req.user as any)._id.toString()) {
      throw new ApiError(403, "You are not allowed to delete this property");
    }

    await property.deleteOne();

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "Property deleted successfully"));
  }
);
