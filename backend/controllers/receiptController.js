import Order from "../models/orderModel.js";

/* =========================
   GENERATE RECEIPT
========================= */
export const generateReceipt = async (req, res) => {
  const { orderId } = req.params;

  // 1️ Get order details (populate customer & measurement)
  const order = await Order.findById(orderId)
    .populate("customer", "name phone")
    .populate("measurement");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // 2️ Build receipt object directly from order
  const receipt = {
    receiptDate: new Date(),
    orderId: order._id,
    customer: {
      id: order.customer._id,
      name: order.customer.name,
      phone: order.customer.phone,
    },
    orderDetails: {
      orderType: order.orderType,
      status: order.status,
      measurementId: order.measurement?._id || null,
      fabrics: order.fabrics.map((f) => ({
        name: f.fabricName,
        unitPrice: f.unitPrice,
        quantity: f.quantity,
        total: f.total,
      })),
      fabricTotal: order.fabricTotal,
      noOfSuitesForStitch: order.noOfSuites,
      stitchingUnitPrice: order.stitchingUnitPrice,
      stitchingTotal: order.stitchingTotal,
      totalAmount: order.totalAmount,
      paidAmount: order.paidAmount,
      remainingBalance: order.remainingBalance,
      deliveryDate: order.deliveryDate,
      assignedTo: order.assignedTo,
    },
    summary: {
      totalAmount: order.totalAmount,
      totalPaid: order.paidAmount,
      remainingBalance: order.remainingBalance,
      orderStatus: order.status,
    },
  };

  res.status(200).json({
    success: true,
    data: receipt,
  });
};
