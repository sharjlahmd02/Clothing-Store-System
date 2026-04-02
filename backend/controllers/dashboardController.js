import Order from "../models/orderModel.js";
import Payment from "../models/paymentModel.js";
import Customer from "../models/customerModel.js";
import Labor from "../models/laborModel.js";
import Attendance from "../models/attendanceModel.js";

/* =========================
    DASHBOARD STATS
========================= */
export const getDashboardStats = async (req, res) => {
  /* =========================
      ORDERS
  ========================= */
  const totalOrders = await Order.countDocuments();

  const pendingOrders = await Order.countDocuments({ status: "pending" });
  const inProgressOrders = await Order.countDocuments({
    status: "in_progress",
  });
  const completedOrders = await Order.countDocuments({ status: "completed" });
  const deliveredOrders = await Order.countDocuments({ status: "delivered" });

  /* =========================
      PAYMENTS
  ========================= */
  const payments = await Payment.find();

  const totalRevenue = payments.reduce((acc, item) => acc + item.amount, 0);

  // today revenue
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayPayments = payments.filter((p) => p.createdAt >= today);
  const todayRevenue = todayPayments.reduce(
    (acc, item) => acc + item.amount,
    0,
  );

  /* =========================
      CUSTOMERS
  ========================= */
  const totalCustomers = await Customer.countDocuments();

  /* =========================
      LABOR
  ========================= */
  const labors = await Labor.find();

  const totalLabors = labors.length;

  const totalSalary = labors.reduce((acc, l) => acc + l.totalSalary, 0);
  const paidSalary = labors.reduce((acc, l) => acc + l.paidSalary, 0);
  const remainingSalary = labors.reduce((acc, l) => acc + l.remainingSalary, 0);

  /* =========================
      ATTENDANCE
  ========================= */
  const attendances = await Attendance.find();

  const totalSuits = attendances.reduce((acc, a) => acc + a.suitesCompleted, 0);

  const todayAttendances = attendances.filter((a) => a.createdAt >= today);

  const todaySuits = todayAttendances.reduce(
    (acc, a) => acc + a.suitesCompleted,
    0,
  );

  /* =========================
    RECENT ORDERS
========================= */
  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .select(
      "customerName phone totalAmount paidAmount remainingBalance status createdAt",
    );

  /* =========================
      RESPONSE
  ========================= */
  res.status(200).json({
    success: true,
    data: {
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        inProgress: inProgressOrders,
        completed: completedOrders,
        delivered: deliveredOrders,
      },
      payments: {
        totalRevenue,
        todayRevenue,
        totalPayments: payments.length,
      },
      customers: {
        total: totalCustomers,
      },
      labor: {
        total: totalLabors,
        totalSalary,
        paidSalary,
        remainingSalary,
      },
      attendance: {
        totalSuits,
        todaySuits,
      },
      recentOrders,
    },
  });
};
