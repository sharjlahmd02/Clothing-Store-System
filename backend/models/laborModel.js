import mongoose from "mongoose";

const laborSchema = new mongoose.Schema(
  {
    /* =========================
        BASIC INFO
    ========================= */
    name: {
      type: String,
      required: [true, "Labor name is required"],
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["tailor", "cutter"],
      required: true,
    },

    joinDate: {
      type: Date,
      default: Date.now,
    },

    /* =========================
        STATS (FROM ATTENDANCE)
    ========================= */
    totalOrdersCompleted: {
      type: Number,
      default: 0,
    },

    totalSalary: {
      type: Number,
      default: 0,
    },

    paidSalary: {
      type: Number,
      default: 0,
    },

    remainingSalary: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Labor = mongoose.model("Labor", laborSchema);

export default Labor;
