import mongoose from "mongoose";
import Payment from "../models/paymentModel.js";
import Order from "../models/orderModel.js";
import getPaymentStatus from "../utils/paymentStatus.js";

/* =========================
    CREATE PAYMENT
========================= */
export const createPayment = async (req, res) => {
  const {
    order: orderId,
    amount,
    paymentMethod,
    paymentType,
    transactionThrough,
    notes,
  } = req.body;

  if (!orderId || !amount || !paymentMethod) {
    res.status(400);
    throw new Error("Order, amount and payment method are required");
  }

  //  Validate ObjectId
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  //  Fetch Order
  const order = await Order.findById(orderId);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  //  Remaining before payment
  const remainingBefore = order.remainingBalance;

  //  Prevent overpayment
  if (amount > remainingBefore) {
    res.status(400);
    throw new Error("Payment exceeds remaining balance");
  }

  //  FULL PAYMENT VALIDATION
  if (paymentType === "full" && amount !== remainingBefore) {
    res.status(400);
    throw new Error("Full payment must equal remaining balance");
  }

  if (amount <= 0) {
    res.status(400);
    throw new Error("Amount must be greater than 0");
  }

  //  Calculate remaining after
  const remainingAfter = remainingBefore - amount;

  //  Create Payment
  const payment = await Payment.create({
    order: order._id,
    customerId: order.customer,
    customerName: order.customerName,
    phone: order.phone,

    amount,
    paymentMethod,
    paymentType,
    transactionThrough,

    remainingBefore,
    remainingAfter,

    notes,
  });

  //  Update Order
  order.paidAmount += amount;
  order.remainingBalance = remainingAfter;

  //  SET PAYMENT STATUS
  order.PaymentStatus = getPaymentStatus(order.totalAmount, order.paidAmount);

  await order.save();

  res.status(201).json({
    success: true,
    data: payment,
  });
};

/* =========================
    GET ALL + SEARCH
========================= */
export const getPayments = async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { customerName: { $regex: req.query.search, $options: "i" } },
          { phone: { $regex: req.query.search, $options: "i" } },
        ],
      }
    : {};

  const payments = await Payment.find(keyword)
    .populate("order")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments,
  });
};

/* =========================
    GET SINGLE PAYMENT
========================= */
export const getPaymentById = async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate("order");

  if (!payment) {
    res.status(404);
    throw new Error("Payment not found");
  }

  res.status(200).json({
    success: true,
    data: payment,
  });
};

/* =========================
    DELETE PAYMENT
========================= */
export const deletePayment = async (req, res) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    res.status(404);
    throw new Error("Payment not found");
  }

  //  Rollback order values
  const order = await Order.findById(payment.order);

  if (order) {
    order.paidAmount -= payment.amount;

    // prevent negative
    order.paidAmount = Math.max(0, order.paidAmount);

    // recalculate remaining
    order.remainingBalance = order.totalAmount - order.paidAmount;

    //  UPDATE STATUS AGAIN
    order.PaymentStatus = getPaymentStatus(order.totalAmount, order.paidAmount);

    await order.save();
  }

  await payment.deleteOne();

  res.status(200).json({
    success: true,
    message: "Payment deleted and order updated",
  });
};
