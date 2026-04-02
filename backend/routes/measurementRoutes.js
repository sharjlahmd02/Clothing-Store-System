import express from "express";
import {
  createMeasurement,
  getMeasurements,
  getMeasurementById,
  updateMeasurement,
  deleteMeasurement
} from "../controllers/measurementController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

router
  .route("/")
  .get(asyncHandler(getMeasurements))
  .post(asyncHandler(createMeasurement));

router
  .route("/:id")
  .get(asyncHandler(getMeasurementById))
  .put(asyncHandler(updateMeasurement))
  .delete(asyncHandler(deleteMeasurement));

export default router;