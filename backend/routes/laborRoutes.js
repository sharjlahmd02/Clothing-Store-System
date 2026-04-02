import express from "express";
import {
  createLabor,
  getLabors,
  getLaborById,
  updateLabor,
  deleteLabor
} from "../controllers/laborController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

router
  .route("/")
  .get(asyncHandler(getLabors))
  .post(asyncHandler(createLabor));

router
  .route("/:id")
  .get(asyncHandler(getLaborById))
  .put(asyncHandler(updateLabor))
  .delete(asyncHandler(deleteLabor));

export default router;