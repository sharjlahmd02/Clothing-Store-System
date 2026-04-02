import Customer from "../models/customerModel.js";
import Order from "../models/orderModel.js";
import Measurement from "../models/measurementModel.js";
import Payment from "../models/paymentModel.js";
import mongoose from "mongoose";

/* =========================
    CREATE CUSTOMER
========================= */
export const createCustomer = async (req, res) => {
  const { name, phone, address } = req.body;

  if (!name || !phone) {
    res.status(400);
    throw new Error("Name and phone are required");
  }

  // check duplicate phone
  const existingCustomer = await Customer.findOne({ phone });
  if (existingCustomer) {
    res.status(400);
    throw new Error("Customer with this phone already exists");
  }

  const customer = await Customer.create({
    name,
    phone,
    address,
  });

  res.status(201).json({
    success: true,
    data: customer,
  });
};

/* =========================
    GET ALL + SEARCH
========================= */
export const getCustomers = async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { phone: { $regex: req.query.search, $options: "i" } },
        ],
      }
    : {};

  const customers = await Customer.find(keyword).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: customers.length,
    data: customers,
  });
};

/* =========================
    GET SINGLE CUSTOMER
========================= */
export const getCustomerById = async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  res.status(200).json({
    success: true,
    data: customer,
  });
};

/* =========================
    UPDATE CUSTOMER
========================= */
export const updateCustomer = async (req, res) => {
  const { name, phone, address } = req.body;

  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  // check phone duplicate (if updating)
  if (phone && phone !== customer.phone) {
    const existingCustomer = await Customer.findOne({ phone });
    if (existingCustomer) {
      res.status(400);
      throw new Error("Phone number already in use");
    }
  }

  customer.name = name || customer.name;
  customer.phone = phone || customer.phone;
  customer.address = address || customer.address;

  const updatedCustomer = await customer.save();

  res.status(200).json({
    success: true,
    data: updatedCustomer,
  });
};

/* =========================
   CUSTOMER PROFILE
========================= */
export const getCustomerProfile = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid customer ID");
  }

  const customer = await Customer.findById(id);

  if (!customer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  //  Orders
  const orders = await Order.find({ customer: id }).sort({ createdAt: -1 });

  //  Payments
  const orderIds = orders.map((o) => o._id);

  const payments = await Payment.find({
    order: { $in: orderIds },
  }).sort({ createdAt: -1 });

  /* =========================
      GROUP PAYMENTS BY ORDER
  ========================= */
  const ordersWithPayments = orders.map((order) => {
    const orderPayments = payments.filter(
      (p) => p.order.toString() === order._id.toString(),
    );

    return {
      orderInfo: {
        orderId: order._id,
        orderType: order.orderType,
        status: order.status,
        totalAmount: order.totalAmount,
        paidAmount: order.paidAmount,
        remainingBalance: order.remainingBalance,
        deliveryDate: order.deliveryDate,
        assignedTo: order.assignedTo,
        createdAt: order.createdAt,
      },
      fabrics: order.fabrics,
      stitching: {
        noOfSuites: order.noOfSuites,
        stitchingUnitPrice: order.stitchingUnitPrice,
        stitchingTotal: order.stitchingTotal,
      },
      payments: orderPayments.map((p) => ({
        paymentId: p._id,
        amount: p.amount,
        paymentMethod: p.paymentMethod,
        paymentType: p.paymentType,
        remainingAfter: p.remainingAfter,
        createdAt: p.createdAt,
      })),
    };
  });

  /* =========================
      SUMMARY
  ========================= */
  const totalOrders = orders.length;

  const totalAmount = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  const totalPaid = orders.reduce((acc, o) => acc + o.paidAmount, 0);

  const totalRemaining = orders.reduce((acc, o) => acc + o.remainingBalance, 0);

  /* =========================
      GLOBAL PAYMENT HISTORY
  ========================= */
  const paymentHistory = payments.map((p) => ({
    paymentId: p._id,
    orderId: p.order,
    amount: p.amount,
    paymentMethod: p.paymentMethod,
    paymentType: p.paymentType,
    createdAt: p.createdAt,
  }));

  res.status(200).json({
    success: true,
    data: {
      customer: {
        id: customer._id,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
      },

      orders: ordersWithPayments,

      paymentHistory,

      summary: {
        totalOrders,
        totalAmount,
        totalPaid,
        totalRemaining,
      },
    },
  });
};

/* =========================
    DELETE CUSTOMER 
========================= */
export const deleteCustomer = async (req, res) => {
  const customerId = req.params.id;

  const customer = await Customer.findById(customerId);

  if (!customer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  //  Delete all related data
  await Measurement.deleteMany({ customer: customerId });

  await Order.deleteMany({ customer: customerId });

  await Payment.deleteMany({ customerId: customerId });

  //  Finally delete customer
  await customer.deleteOne();

  res.status(200).json({
    success: true,
    message: "Customer and all related data deleted successfully",
  });
};
