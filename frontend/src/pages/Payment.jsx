import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Plus,
  Calendar,
  CreditCard,
  DollarSign,
  Filter,
} from "lucide-react";
import api from "../services/api";

const Payment = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [newPayment, setNewPayment] = useState({
    order: "",
    amount: "",
    paymentMethod: "cash",
    paymentType: "partial",
    transactionThrough: "",
    notes: "",
  });

  const [orderSearch, setOrderSearch] = useState("");
  const [isOrderOpen, setIsOrderOpen] = useState(false);

  const [amountError, setAmountError] = useState("");

  const queryClient = useQueryClient();

  // Fetch all orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const response = await api.get("/order");
      return response.data.data || response.data;
    },
  });

  // Fetch payments with search
  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ["payments", searchTerm],
    queryFn: async () => {
      const response = await api.get(
        `/payment${searchTerm ? `?search=${searchTerm}` : ""}`,
      );
      return response.data.data || response.data;
    },
  });

  // Mutation to add a new payment
  const addPaymentMutation = useMutation({
    mutationFn: (paymentData) => api.post("/payment", paymentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setShowAddPaymentModal(false);
      setNewPayment({
        order: "",
        amount: "",
        paymentMethod: "cash",
        paymentType: "partial",
        transactionThrough: "",
        notes: "",
      });
    },
  });

  // Mutation to delete a payment
  const deletePaymentMutation = useMutation({
    mutationFn: (paymentId) => api.delete(`/payment/${paymentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  // State for delete confirmation modal
  const [paymentToDelete, setPaymentToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Handle delete payment
  const handleDeletePayment = async () => {
    if (!paymentToDelete) return;

    await deletePaymentMutation.mutateAsync(paymentToDelete._id);
    setShowDeleteModal(false);
    setPaymentToDelete(null);
  };

  // Filter payments based on selected order only (search is handled by backend)
  const filteredPayments = payments.filter((payment) => {
    return (
      !selectedOrder ||
      (payment.order?._id || payment.orderId) === selectedOrder
    );
  });

  // Handle adding a new payment
  const handleAddPayment = async (e) => {
    e.preventDefault();

    if (amountError) {
      return; // stop submission
    }
    if (!newPayment.order || !newPayment.amount) return;

    await addPaymentMutation.mutateAsync({
      order: newPayment.order,
      amount: parseFloat(newPayment.amount),
      paymentMethod: newPayment.paymentMethod,
      paymentType: newPayment.paymentType,
      transactionThrough: newPayment.transactionThrough,
      notes: newPayment.notes,
    });
  };

  // Get customer name for an order ID
  const getCustomerName = (orderId) => {
    const order = orders.find((o) => o._id === orderId);
    return order ? order.customerName : "Unknown Customer";
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.customerName?.toLowerCase().includes(orderSearch.toLowerCase()) ||
      order.phone?.includes(orderSearch),
  );

  const selectedOrderData = orders.find((o) => o._id === newPayment.order);

  const remainingBalance = selectedOrderData?.remainingBalance || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Payments
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track and manage customer payments
          </p>
        </div>

        <button
          onClick={() => setShowAddPaymentModal(true)}
          className="inline-flex items-center px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Payment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Payments</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {payments.length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <CreditCard className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Amount</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                Rs{" "}
                {formatCurrency(
                  payments.reduce((sum, p) => sum + (p.amount || 0), 0),
                )}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <DollarSign className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Avg. Payment</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                Rs{" "}
                {payments.length > 0
                  ? formatCurrency(
                      payments.reduce((sum, p) => sum + (p.amount || 0), 0) /
                        payments.length,
                    )
                  : "0.00"}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <Calendar className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search payments by order, customer, or method..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={selectedOrder}
            onChange={(e) => setSelectedOrder(e.target.value)}
            className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
          >
            <option value="">All Orders</option>
            {orders.map((order) => (
              <option key={order._id} value={order._id}>
                {order.orderType} - {order.customerName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Order ID</th>
                <th className="px-6 py-3 text-left">Amount</th>
                <th className="px-6 py-3 text-left">Method</th>
                <th className="px-6 py-3 text-left">Type</th>
                <th className="px-6 py-3 text-left">Date</th>
                <th className="px-6 py-3 text-left">Notes</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition">
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                          {payment.customerName?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {payment.customerName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {payment.phone}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {payment.order?._id || payment.orderId}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-green-600">
                      Rs {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {payment.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 capitalize">
                        {payment.paymentType || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {payment.createdAt
                        ? new Date(payment.createdAt).toLocaleDateString()
                        : new Date(payment.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {payment.notes || "-"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setPaymentToDelete(payment);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition"
                        title="Delete payment"
                      >
                        <svg
                          className="h-4 w-4 text-red-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center">
                    <CreditCard className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-sm text-gray-500">
                      {selectedOrder
                        ? "No payments found for selected order"
                        : "No payments yet"}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Payment Modal */}
      {showAddPaymentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Add New Payment
            </h3>

            <form onSubmit={handleAddPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order *
                </label>
                <div className="relative">
                  {/* Selected Value */}
                  <div
                    onClick={() => setIsOrderOpen(!isOrderOpen)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg cursor-pointer flex justify-between items-center"
                  >
                    <span>
                      {newPayment.order
                        ? (() => {
                            const selected = orders.find(
                              (o) => o._id === newPayment.order,
                            );
                            return selected
                              ? `${selected.customerName} - ${selected.phone}`
                              : "Select an order";
                          })()
                        : "Select an order"}
                    </span>
                  </div>

                  {/* Dropdown */}
                  {isOrderOpen && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                      {/* Search */}
                      <div className="p-2 border-b">
                        <input
                          type="text"
                          placeholder="Search by name or phone..."
                          className="w-full px-2 py-2 text-sm border border-gray-200 rounded-md"
                          value={orderSearch}
                          onChange={(e) => setOrderSearch(e.target.value)}
                        />
                      </div>

                      {/* List */}
                      <div className="max-h-48 overflow-auto">
                        {filteredOrders.map((order) => (
                          <div
                            key={order._id}
                            onClick={() => {
                              setNewPayment({
                                ...newPayment,
                                order: order._id,
                              });
                              setIsOrderOpen(false);
                              setOrderSearch("");
                            }}
                            className="px-4 py-2 text-sm hover:bg-gray-50 cursor-pointer"
                          >
                            {order.customerName} - {order.phone}
                          </div>
                        ))}

                        {filteredOrders.length === 0 && (
                          <div className="px-4 py-2 text-sm text-gray-400">
                            No results found
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {newPayment.order && (
                <div className="text-sm text-gray-600 mt-1">
                  Remaining Balance:
                  <span className="font-semibold text-gray-900 ml-1">
                    Rs {formatCurrency(remainingBalance)}
                  </span>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newPayment.amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    setNewPayment({ ...newPayment, amount: value });

                    const amount = parseFloat(value);

                    if (!value) {
                      setAmountError("");
                      return;
                    }

                    if (isNaN(amount) || amount <= 0) {
                      setAmountError("Amount must be greater than 0");
                    } else if (amount > remainingBalance) {
                      setAmountError("Amount exceeds remaining balance");
                    } else if (
                      newPayment.paymentType === "full" &&
                      amount !== remainingBalance
                    ) {
                      setAmountError(
                        "Full payment must equal remaining balance",
                      );
                    } else {
                      setAmountError("");
                    }
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter amount"
                  required
                />
                {amountError && (
                  <p className="text-xs text-red-500 mt-1">{amountError}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={newPayment.paymentMethod}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        paymentMethod: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  >
                    <option value="cash">Cash</option>
                    <option value="online">Online</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Type
                  </label>
                  <select
                    value={newPayment.paymentType}
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewPayment({ ...newPayment, paymentType: value });

                      const amount = parseFloat(newPayment.amount);

                      if (value === "full" && amount !== remainingBalance) {
                        setAmountError(
                          "Full payment must equal remaining balance",
                        );
                      } else {
                        setAmountError("");
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  >
                    <option value="advance">Advance</option>
                    <option value="partial">Partial</option>
                    <option value="remaining">Remaining</option>
                    <option value="full">Full</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transaction Through
                </label>
                <input
                  type="text"
                  value={newPayment.transactionThrough}
                  onChange={(e) =>
                    setNewPayment({
                      ...newPayment,
                      transactionThrough: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Bank, Easypaisa, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={newPayment.notes}
                  onChange={(e) =>
                    setNewPayment({ ...newPayment, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Additional notes"
                  rows="2"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPaymentModal(false);
                    setNewPayment({
                      order: "",
                      amount: "",
                      paymentMethod: "cash",
                      paymentType: "partial",
                      transactionThrough: "",
                      notes: "",
                    });
                  }}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    addPaymentMutation.isPending ||
                    amountError ||
                    !newPayment.amount ||
                    !newPayment.order ||
                    addPaymentMutation.isPending
                  }
                  className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
                >
                  {addPaymentMutation.isPending ? (
                    <>
                      <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    "Add Payment"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && paymentToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg
                  className="h-5 w-5 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Payment
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Are you sure you want to delete this payment of <br />
                <span className="text-gray-900 font-medium">
                  Rs {formatCurrency(paymentToDelete.amount)}
                </span>{" "}
                for order{" "}
                <span className="text-gray-900 font-medium">
                  {paymentToDelete.order?._id || paymentToDelete.orderId}
                </span>
                ?
              </p>

              <p className="text-xs text-red-600 mt-3">
                This will also update the associated order's payment balance.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setPaymentToDelete(null);
                }}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDeletePayment}
                disabled={deletePaymentMutation.isPending}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center disabled:opacity-50"
              >
                {deletePaymentMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  "Delete Payment"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment;
