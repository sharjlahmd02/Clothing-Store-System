import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    /* =========================
        CUSTOMER INFO
    ========================= */
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },

    customerName: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    /* =========================
        MEASUREMENT (OPTIONAL)
    ========================= */
    measurement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Measurement",
    },

    /* =========================
        ORDER TYPE
    ========================= */
    orderType: {
      type: String,
      enum: ["Stitching", "Fabric", "Both"],
      required: true,
    },

    /* =========================
        FABRIC DETAILS
    ========================= */

    fabrics: [
      {
        fabricName: {
          type: String,
          required: true,
          trim: true,
        },
        unitPrice: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
        total: {
          type: Number,
          default: 0,
        },
      },
    ],

    fabricTotal: {
      type: Number,
      default: 0,
    },

    /* =========================
        STITCHING DETAILS
    ========================= */
    noOfSuites: {
      type: Number,
      default: 0,
    },

    stitchingUnitPrice: {
      type: Number,
    },

    stitchingTotal: {
      type: Number,
      default: 0,
    },

    /* =========================
        PAYMENT
    ========================= */
    totalAmount: {
      type: Number,
      default: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
    },

    remainingBalance: {
      type: Number,
      default: 0,
    },

    PaymentStatus: {
      type: String,
      enum: ["paid", "partial", "unpaid"],
      default: "unpaid",
    },

    /* =========================
        STATUS
    ========================= */
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "delivered", "cancelled"],
      default: "pending",
    },

    /* =========================
        DELIVERY + LABOR
    ========================= */
    deliveryDate: {
      type: Date,
    },

    assignedTo: {
      type: String, // later: reference to Labor model
      trim: true,
    },

    /* =========================
        NOTES
    ========================= */
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

/* =========================
    AUTO CALCULATIONS
========================= */
orderSchema.pre("save", function () {
  //  fabric total
  this.fabricTotal = this.fabrics.reduce((sum, item) => {
    item.total = item.unitPrice * (item.quantity || 1);
    return sum + item.total;
  }, 0);

  //  stitching total
  this.stitchingTotal = (this.stitchingUnitPrice || 0) * (this.noOfSuites || 1);

  //  grand total
  this.totalAmount = this.fabricTotal + this.stitchingTotal;

  //  remaining
  this.remainingBalance = this.totalAmount - (this.paidAmount || 0);
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
