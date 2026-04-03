import Order from "../models/orderModel.js";
import Customer from "../models/customerModel.js";
import Measurement from "../models/measurementModel.js";
import Payment from "../models/paymentModel.js";

/* =========================
    CREATE ORDER
========================= */
export const createOrder = async (req, res) => {
  const {
    customer,
    measurement,
    orderType,
    fabrics, 
    noOfSuites,
    stitchingUnitPrice,
    paidAmount,
    deliveryDate,
    assignedTo,
    notes,
  } = req.body;

  if (!customer || !orderType) {
    res.status(400);
    throw new Error("Customer and order type are required");
  }

  // get customer
  const existingCustomer = await Customer.findById(customer);
  if (!existingCustomer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  /* =========================
       ORDER TYPE VALIDATION
  ========================= */

  if (orderType === "Stitching") {
    if (!measurement) {
      res.status(400);
      throw new Error("Measurement is required for stitching");
    }
  }

  if (orderType === "Fabric") {
    if (!fabrics || fabrics.length === 0) {
      res.status(400);
      throw new Error("At least one fabric is required");
    }
  }

  if (orderType === "Both") {
    if (!measurement || !fabrics || fabrics.length === 0) {
      res.status(400);
      throw new Error("Measurement and fabrics both are required");
    }
  }

  // validate measurement
  if (measurement) {
    const existingMeasurement = await Measurement.findById(measurement);
    if (!existingMeasurement) {
      res.status(404);
      throw new Error("Measurement not found");
    }
  }

  const order = await Order.create({
    customer,
    customerName: existingCustomer.name,
    phone: existingCustomer.phone,

    measurement,
    orderType,

    fabrics, 

    noOfSuites,
    stitchingUnitPrice,

    paidAmount,
    deliveryDate,
    assignedTo,
    notes,
  });

  res.status(201).json({
    success: true,
    data: order,
  });
};


/* =========================
    GET ALL + SEARCH
========================= */
export const getOrders = async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { customerName: { $regex: req.query.search, $options: "i" } },
          { phone: { $regex: req.query.search, $options: "i" } },
        ],
      }
    : {};

  const orders = await Order.find(keyword)
    .populate("customer", "name phone")
    .populate("measurement")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
};



/* =========================
    GET SINGLE ORDER
========================= */
export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("customer", "name phone")
    .populate("measurement");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  res.status(200).json({
    success: true,
    data: order,
  });
};

/* =========================
    UPDATE ORDER
========================= */
export const updateOrder = async (req, res) => {
  const {
    customer,
    measurement,
    orderType,
    fabrics,
    noOfSuites,
    stitchingUnitPrice,
    paidAmount,
    deliveryDate,
    assignedTo,
    notes,
    status
  } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  /* =========================
      CUSTOMER UPDATE 
  ========================= */
  if (customer) {
    const existingCustomer = await Customer.findById(customer);
    if (!existingCustomer) {
      res.status(404);
      throw new Error("Customer not found");
    }

    order.customer = customer;
    order.customerName = existingCustomer.name;
    order.phone = existingCustomer.phone;
  }

  /* =========================
      ORDER TYPE VALIDATION
  ========================= */
  const finalOrderType = orderType || order.orderType;

  if (finalOrderType === "Stitching") {
    if (!measurement && !order.measurement) {
      res.status(400);
      throw new Error("Measurement is required for stitching");
    }
  }

  if (finalOrderType === "Fabric") {
    if ((!fabrics || fabrics.length === 0) && (!order.fabrics || order.fabrics.length === 0)) {
      res.status(400);
      throw new Error("At least one fabric is required");
    }
  }

  if (finalOrderType === "Both") {
    if (
      (!measurement && !order.measurement) ||
      (!fabrics && (!order.fabrics || order.fabrics.length === 0))
    ) {
      res.status(400);
      throw new Error("Measurement and fabrics both are required");
    }
  }

  /* =========================
      MEASUREMENT VALIDATION
  ========================= */
  if (measurement) {
    const existingMeasurement = await Measurement.findById(measurement);
    if (!existingMeasurement) {
      res.status(404);
      throw new Error("Measurement not found");
    }
    order.measurement = measurement;
  }

  /* =========================
      FABRICS VALIDATION
  ========================= */
  if (fabrics) {
    if (!Array.isArray(fabrics) || fabrics.length === 0) {
      res.status(400);
      throw new Error("Fabrics must be a non-empty array");
    }

    fabrics.forEach((item) => {
      if (!item.fabricName || !item.unitPrice) {
        res.status(400);
        throw new Error("Each fabric must have name and unit price");
      }

      if (item.unitPrice < 0 || item.quantity < 0) {
        res.status(400);
        throw new Error("Invalid fabric values");
      }
    });

    order.fabrics = fabrics;
  }

  /* =========================
      OTHER FIELDS
  ========================= */
  if (orderType) order.orderType = orderType;
  if (noOfSuites) order.noOfSuites = noOfSuites;
  if (stitchingUnitPrice) order.stitchingUnitPrice = stitchingUnitPrice;
  if (deliveryDate) order.deliveryDate = deliveryDate;
  if (assignedTo) order.assignedTo = assignedTo;
  if (notes) order.notes = notes;
  if (status) order.status = status;

  /* =========================
      PAYMENT VALIDATION
  ========================= */
  if (paidAmount !== undefined) {
    if (paidAmount < 0) {
      res.status(400);
      throw new Error("Paid amount cannot be negative");
    }
    order.paidAmount = paidAmount;
  }

  /* =========================
      SAVE (Triggers pre-save)
  ========================= */
  const updatedOrder = await order.save();

  res.status(200).json({
    success: true,
    data: updatedOrder
  });
};


/* =========================
    DELETE ORDER 
========================= */
export const deleteOrder = async (req, res) => {
  const orderId = req.params.id;

  const order = await Order.findById(orderId);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  //  Delete related payments
  await Payment.deleteMany({ order: orderId });

  //  Delete order
  await order.deleteOne();

  res.status(200).json({
    success: true,
    message: "Order and related payments deleted successfully",
  });
};
