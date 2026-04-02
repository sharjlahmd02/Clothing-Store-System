import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    /* =========================
        REFERENCES
    ========================= */
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "Order is required"]
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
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
        PAYMENT DETAILS
    ========================= */
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be greater than 0"]
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "online"],
      required: true
    },

    paymentType: {
      type: String,
      enum: ["full", "partial", "advance", "remaining"],
      default: "advance"
    },

    transactionThrough: {
      type: String,
      trim: true
    },

    /* =========================
        BALANCE SNAPSHOT 
    ========================= */
    remainingBefore: {
      type: Number,
      required: true
    },

    remainingAfter: {
      type: Number,
      required: true
    },

    /* =========================
        NOTES
    ========================= */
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

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;