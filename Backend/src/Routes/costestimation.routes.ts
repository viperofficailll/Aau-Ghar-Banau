import express from "express";
import { getEstimation } from "../Controllers/estimation.controller.js";
import { verifyJWT } from "../Midddlewares/auth.middleware.js";

export const costEstimator  = express.Router()



costEstimator.post('/estimate',verifyJWT,getEstimation)