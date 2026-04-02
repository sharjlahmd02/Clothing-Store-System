import mongoose from "mongoose";
import Labor from "../models/laborModel.js";
import Attendance from "../models/attendanceModel.js";

/* =========================
    CREATE LABOR
========================= */
export const createLabor = async (req, res) => {
  const { name, phone, role, joinDate } = req.body;

  if (!name || !phone || !role) {
    res.status(400);
    throw new Error("Name, phone and role are required");
  }

  //  Check duplicate phone
  const existingLabor = await Labor.findOne({ phone });
  if (existingLabor) {
    res.status(400);
    throw new Error("Labor with this phone already exists");
  }

  const labor = await Labor.create({
    name,
    phone,
    role,
    joinDate
  });

  res.status(201).json({
    success: true,
    data: labor
  });
};

/* =========================
    GET ALL + SEARCH
========================= */
export const getLabors = async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { phone: { $regex: req.query.search, $options: "i" } }
        ]
      }
    : {};

  const labors = await Labor.find(keyword).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: labors.length,
    data: labors
  });
};

/* =========================
    GET SINGLE LABOR
========================= */
export const getLaborById = async (req, res) => {
  const { id } = req.params;

  //  validate ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid labor ID");
  }

  const labor = await Labor.findById(id);

  if (!labor) {
    res.status(404);
    throw new Error("Labor not found");
  }

  res.status(200).json({
    success: true,
    data: labor
  });
};

/* =========================
    UPDATE LABOR
========================= */
export const updateLabor = async (req, res) => {
  const { id } = req.params;
  const { name, phone, role, joinDate } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid labor ID");
  }

  const labor = await Labor.findById(id);

  if (!labor) {
    res.status(404);
    throw new Error("Labor not found");
  }

  //  Phone update check
  if (phone && phone !== labor.phone) {
    const existingLabor = await Labor.findOne({ phone });
    if (existingLabor) {
      res.status(400);
      throw new Error("Phone already in use");
    }
    labor.phone = phone;
  }

  if (name) labor.name = name;
  if (role) labor.role = role;
  if (joinDate) labor.joinDate = joinDate;

  const updatedLabor = await labor.save();

  res.status(200).json({
    success: true,
    data: updatedLabor
  });
};

/* =========================
    DELETE LABOR (WITH CLEANUP)
========================= */
export const deleteLabor = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid labor ID");
  }

  const labor = await Labor.findById(id);

  if (!labor) {
    res.status(404);
    throw new Error("Labor not found");
  }

  //  1. Delete related attendance
  await Attendance.deleteMany({ labor: id });

  //  2. Delete labor
  await labor.deleteOne();

  res.status(200).json({
    success: true,
    message: "Labor and related attendance deleted successfully"
  });
};