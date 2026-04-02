import express from "express";
import { generateReceipt } from "../controllers/receiptController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

// GET receipt by orderId
router.get("/:orderId", asyncHandler(generateReceipt));

export default router;