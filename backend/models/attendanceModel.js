import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    /* =========================
        LABOR REFERENCE
    ========================= */
    labor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labor",
      required: [true, "Labor is required"]
    },

    laborName: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    /* =========================
        WORK DETAILS
    ========================= */
    date: {
      type: Date,
      default: Date.now
    },

    suitesCompleted: {
      type: Number,
      required: true,
      min: 0
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    amountReceived: {
      type: Number,
      default: 0
    },

    remainingAmount: {
      type: Number,
      default: 0
    },

    notes: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;