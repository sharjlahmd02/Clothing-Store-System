import express from "express";
import {
  createPayment,
  getPayments,
  getPaymentById,
  deletePayment
} from "../controllers/paymentController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

router
  .route("/")
  .get(asyncHandler(getPayments))
  .post(asyncHandler(createPayment));

router
  .route("/:id")
  .get(asyncHandler(getPaymentById))
  .delete(asyncHandler(deletePayment));

export default router;