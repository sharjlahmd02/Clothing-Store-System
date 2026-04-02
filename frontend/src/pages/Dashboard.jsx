import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  User,
  Users,
  Calendar,
  TrendingUp,
  Loader2,
} from "lucide-react";
import api from "../services/api";

const Dashboard = () => {
  const {
    data: dashboardData,
    isLoading,
    error,
    isError,
  } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      try {
        const response = await api.get("/dashboard");
        return response.data.data;
      } catch (err) {
        throw err;
      }
    },
    retry: 1,
    staleTime: 60000,
  });

  const stats = dashboardData
    ? [
        {
          title: "Total Orders",
          value: dashboardData.orders.total,
          change: `${dashboardData.orders.pending} Pending`,
          icon: Package,
        },
        {
          title: "Customers",
          value: dashboardData.customers.total,
          change: "Total Customers",
          icon: User,
        },
        {
          title: "Labor",
          value: dashboardData.labor.total,
          change: `Salary Rs ${dashboardData.labor.totalSalary}`,
          icon: Users,
        },
      ]
    : [];

  const recentOrders = dashboardData?.recentOrders || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-gray-600" />
        <span className="ml-2 text-gray-500 text-sm">Loading dashboard...</span>
      </div>
    );
  }

  if (isError || error) {
    return (
      <div className="border border-gray-200 bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">
          Failed to load dashboard. Please check backend.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
          Dashboard
        </h1>

        <p className="text-sm text-gray-500">
          Overview of your tailoring business performance, recent orders, and
          activity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-2 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1 text-gray-400" />
                    {stat.change}
                  </p>
                </div>

                <div className="p-2 bg-gray-100 rounded-lg">
                  <Icon className="h-5 w-5 text-gray-700" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-medium text-gray-900">Recent Orders</h2>
          <button className="text-xs text-gray-500 hover:text-gray-900">
            View All
          </button>
        </div>

        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 text-left">Customer</th>
                  <th className="px-6 py-3 text-left">Contact</th>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Amount</th>
                  <th className="px-6 py-3 text-left">Payment</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order, index) => {
                  const initials = order.customerName
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase();

                  return (
                    <tr key={index} className="hover:bg-gray-50 transition">
                      {/* Customer */}
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                          {initials}
                        </div>
                        <span className="text-gray-900 font-medium">
                          {order.customerName}
                        </span>
                      </td>

                      {/* Phone */}
                      <td className="px-6 py-4 text-gray-500">{order.phone}</td>

                      {/* Date */}
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* Total Amount */}
                      <td className="px-6 py-4 text-gray-900 font-medium">
                        Rs {order.totalAmount.toLocaleString()}
                      </td>

                      {/* Payment Breakdown */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col text-xs">
                          <span className="text-gray-700">
                            Paid: Rs {order.paidAmount.toLocaleString()}
                          </span>
                          <span className="text-gray-400">
                            Due: Rs {order.remainingBalance.toLocaleString()}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 text-xs rounded-full border font-medium capitalize ${
                            order.status === "completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : order.status === "pending"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : order.status === "inProgress"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-gray-50 text-gray-600 border-gray-200"
                          }`}
                        >
                          {order.status === "inProgress"
                            ? "In Progress"
                            : order.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-sm text-gray-500">No orders available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
