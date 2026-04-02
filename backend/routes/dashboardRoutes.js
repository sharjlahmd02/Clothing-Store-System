import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

router.get("/", asyncHandler(getDashboardStats));

export default router;