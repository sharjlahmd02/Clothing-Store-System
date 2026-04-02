import mongoose from "mongoose";
import Attendance from "../models/attendanceModel.js";
import Labor from "../models/laborModel.js";

/* =========================
    CREATE ATTENDANCE
========================= */
export const createAttendance = async (req, res) => {
  const {
    labor: laborId,
    suitesCompleted,
    amount,
    amountReceived,
    notes
  } = req.body;

  if (!laborId || suitesCompleted === undefined || amount === undefined) {
    res.status(400);
    throw new Error("Labor, suitesCompleted and amount are required");
  }

  if (!mongoose.Types.ObjectId.isValid(laborId)) {
    res.status(400);
    throw new Error("Invalid labor ID");
  }

  const labor = await Labor.findById(laborId);

  if (!labor) {
    res.status(404);
    throw new Error("Labor not found");
  }

  const remainingAmount = amount - (amountReceived || 0);

  const attendance = await Attendance.create({
    labor: labor._id,
    laborName: labor.name,
    phone: labor.phone,
    suitesCompleted,
    amount,
    amountReceived,
    remainingAmount,
    notes
  });

  //  UPDATE LABOR STATS
  labor.totalOrdersCompleted += suitesCompleted;
  labor.totalSalary += amount;
  labor.paidSalary += amountReceived || 0;
  labor.remainingSalary = labor.totalSalary - labor.paidSalary;

  await labor.save();

  res.status(201).json({
    success: true,
    data: attendance
  });
};

/* =========================
    GET ALL + SEARCH
========================= */
export const getAttendances = async (req, res) => {
  const { search } = req.query;

  let keyword = {};

  if (search) {
    keyword = {
      $or: [
        { laborName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ]
    };
  }

  const attendances = await Attendance.find(keyword)
    .populate("labor")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: attendances.length,
    data: attendances
  });
};

/* =========================
    GET SINGLE
========================= */
export const getAttendanceById = async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);

  if (!attendance) {
    res.status(404);
    throw new Error("Attendance not found");
  }

  res.status(200).json({
    success: true,
    data: attendance
  });
};

/* =========================
    DELETE ATTENDANCE
========================= */
export const deleteAttendance = async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);

  if (!attendance) {
    res.status(404);
    throw new Error("Attendance not found");
  }

  const labor = await Labor.findById(attendance.labor);

  if (labor) {
    labor.totalOrdersCompleted -= attendance.suitesCompleted;
    labor.totalSalary -= attendance.amount;
    labor.paidSalary -= attendance.amountReceived;
    labor.remainingSalary = labor.totalSalary - labor.paidSalary;

    await labor.save();
  }

  await attendance.deleteOne();

  res.status(200).json({
    success: true,
    message: "Attendance deleted and labor updated"
  });
};