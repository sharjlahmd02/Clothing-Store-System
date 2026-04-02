import express from "express";
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder
} from "../controllers/orderController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

router
  .route("/")
  .get(asyncHandler(getOrders))
  .post(asyncHandler(createOrder));

router
  .route("/:id")
  .get(asyncHandler(getOrderById))
  .put(asyncHandler(updateOrder))
  .delete(asyncHandler(deleteOrder));

export default router;