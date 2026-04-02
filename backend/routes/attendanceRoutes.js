import express from "express";
import {
  createAttendance,
  getAttendances,
  getAttendanceById,
  deleteAttendance
} from "../controllers/attendanceController.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = express.Router();

router
  .route("/")
  .get(asyncHandler(getAttendances))
  .post(asyncHandler(createAttendance));

router
  .route("/:id")
  .get(asyncHandler(getAttendanceById))
  .delete(asyncHandler(deleteAttendance));

export default router;