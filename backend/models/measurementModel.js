import mongoose from "mongoose";

const measurementSchema = new mongoose.Schema(
  {
    /* =========================
        CUSTOMER REFERENCE
    ========================= */
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"]
    },

    customerName: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    /* =========================
        KAMEEZ MEASUREMENTS
    ========================= */
    kameezLambai: Number,
    aasteen: Number,
    teera: Number,
    chorai: Number,

    kalarType: {
      type: String,
      enum: ["Sherwani", "Kalar"]
    },

    /* =========================
        SHALWAR MEASUREMENTS
    ========================= */
    shalwarType: {
      type: String,
      enum: ["pajama", "shalwar"]
    },

    shalwarLambai: Number,
    paancha: Number,

    shalwarPocket: {
      type: String,
      enum: ["yes", "no"]
    },

    shalwarGhair: {
      type: String,
      enum: ["yes", "no"]
    },

    /* =========================
        STITCHING OPTIONS
    ========================= */
    silaiType: {
      type: String,
      enum: ["single", "double"]
    },

    damanType: {
      type: String,
      enum: ["gol", "chakor"]
    },

    kuffType: {
      type: String,
      enum: ["gol", "chakor"]
    },

    /* =========================
        EXTRA
    ========================= */
    extraDetails: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Measurement = mongoose.model("Measurement", measurementSchema);

export default Measurement;