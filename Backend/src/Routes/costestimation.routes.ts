import express from "express";
import { getEstimation } from "../Controllers/estimation.controller.js";

export const costEstimator  = express.Router()



costEstimator.post('/estimate',getEstimation)