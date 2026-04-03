import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Package,
  User,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  Receipt,
  FileText,
} from "lucide-react";
import api from "../services/api";

const Order = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const {
    data: orders = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const response = await api.get("/order");
      return response.data.data || response.data;
    },
    retry: 1,
    staleTime: 60000,
  });

  const deleteMutation = useMutation({
    mutationFn: (orderId) => api.delete(`/order/${orderId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setShowDeleteModal(false);
      setOrderToDelete(null);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/order/${id}`, { status }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  const handleDelete = async () => {
    if (!orderToDelete) return;
    await deleteMutation.mutateAsync(orderToDelete._id);
  };

  // Filter orders based on search term
  const filteredOrders = useMemo(() => {
    if (!orders) return [];

    return orders.filter((order) => {
      const term = searchTerm.toLowerCase().trim();

      //  If empty → return all
      if (!term) return true;

      const isStatusSearch = ["paid", "partial", "unpaid"].includes(term);
      const isOrderStatusSearch = [
        "pending",
        "completed",
        "cancelled",
      ].includes(term);

      return (
        order.customerName.toLowerCase().includes(term) ||
        order.orderType.toLowerCase().includes(term) ||
        order.phone.toLowerCase().includes(term) ||
        //  Payment Status
        (isStatusSearch
          ? order.PaymentStatus.toLowerCase() === term
          : order.PaymentStatus.toLowerCase().includes(term)) ||
        //  Order Status
        (isOrderStatusSearch
          ? order.status.toLowerCase() === term
          : order.status.toLowerCase().includes(term))
      );
    });
  }, [orders, searchTerm]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 p-6 rounded-xl">
        <div className="flex items-center">
          <AlertCircle className="h-6 w-6 text-red-500 mr-3" />
          <div>
            <h3 className="text-red-800 font-medium">Error Loading Orders</h3>
            <p className="text-red-600 text-sm mt-1">
              {error.message ||
                "An error occurred while loading orders. Please try again."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Orders
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and track customer orders.
          </p>
        </div>

        <button
          onClick={() => navigate("/order/new")}
          className="inline-flex items-center px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Order
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Orders</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {orders.length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <Package className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Completed</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {orders.filter((o) => o.status === "completed").length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <CheckCircle className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">In Progress</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {orders.filter((o) => o.status === "in_progress").length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <Clock className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search orders..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Details</th>
                <th className="px-6 py-3 text-left">Amount</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Payment Status</th>
                <th className="px-6 py-3 text-left">Ordered At</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition">
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                          {order.customerName?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-gray-400">{order.phone}</p>
                        </div>
                      </div>
                    </td>

                    {/* Details */}
                    <td className="px-6 py-4 text-sm text-gray-600 space-y-1">
                      <p className="text-xs text-gray-400 uppercase">
                        {order.orderType}
                      </p>

                      <p className="text-xs">
                        Delivery:{" "}
                        <span className="text-gray-800 font-medium">
                          {order.deliveryDate
                            ? new Date(order.deliveryDate).toLocaleDateString()
                            : "—"}
                        </span>
                      </p>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 text-sm">
                      <p className="font-medium text-gray-900">
                        Rs.{order.totalAmount?.toLocaleString() || "0.00"}
                      </p>

                      <p className="text-xs text-gray-400">
                        Paid: Rs.{order.paidAmount?.toLocaleString() || "0.00"}
                      </p>

                      <p className="text-xs text-gray-500 font-medium">
                        Remaining: Rs.
                        {order.remainingBalance?.toLocaleString() || "0.00"}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          statusMutation.mutate({
                            id: order._id,
                            status: e.target.value,
                          })
                        }
                        className={`text-xs px-2 py-1 rounded-md border focus:outline-none ${
                          order.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : order.status === "in_progress"
                              ? "bg-yellow-100 text-yellow-700"
                              : order.status === "pending"
                                ? "bg-gray-100 text-gray-700"
                                : order.status === "cancelled"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium capitalize
      ${
        order.PaymentStatus === "paid"
          ? "bg-green-100 text-green-700"
          : order.PaymentStatus === "partial"
            ? "bg-yellow-100 text-yellow-700"
            : "bg-red-100 text-red-700"
      }
    `}
                      >
                        {order.PaymentStatus}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm">
                        <span className="text-gray-500 font-medium">
                          {order.deliveryDate
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => navigate(`/order/${order._id}/edit`)}
                          className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                        >
                          <Edit className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() => navigate(`/receipt/${order._id}`)}
                          className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                        >
                          <Receipt className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() => navigate(`/order/${order._id}`)}
                          className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                        >
                          <FileText className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() => {
                            setOrderToDelete(order);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <Package className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-sm text-gray-500">
                      {searchTerm ? "No results found" : "No orders yet"}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && orderToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                <Trash2 className="h-5 w-5 text-gray-600" />
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Order
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Remove order of{" "}
                <span className="text-gray-900 font-medium">
                  {orderToDelete.orderType}
                </span>{" "}
                <br />
                for{" "}
                <span className="text-gray-900 font-medium">
                  {orderToDelete.customerName}
                </span>
                ?
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setOrderToDelete(null);
                }}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
              >
                {deleteMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Order;
