import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Edit,
  User,
  Phone,
  Calendar,
  CreditCard,
  Package,
  Ruler,
} from "lucide-react";
import api from "../services/api";

const OrderDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const res = await api.get(`/order/${id}`);
      return res.data.data || res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-80">
        <div className="animate-spin h-10 w-10 border-b-2 border-gray-900 rounded-full"></div>
      </div>
    );
  }

  if (!order) return <p className="text-center">Order not found</p>;

  return (
    <div className="max-w-5xl mx-auto">

      {/* Header (Same Theme as Form) */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/order")}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-4 transition"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </button>

        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
              Order Details
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Complete information about this order
            </p>
          </div>

          <button
            onClick={() => navigate(`/order/${id}/edit`)}
            className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg flex items-center hover:bg-gray-800"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-8">

        {/* Customer */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-sm font-medium text-gray-900 mb-6">Customer</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Name:</span>
              <span className="text-gray-900">{order.customerName}</span>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Phone:</span>
              <span className="text-gray-900">{order.phone}</span>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-sm font-medium text-gray-900 mb-6">Order Info</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">

            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Type:</span>
              <span className="text-gray-900">{order.orderType}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-gray-500">Status:</span>
              <span className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-700">
                {order.status}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Delivery:</span>
              <span className="text-gray-900">
                {order.deliveryDate
                  ? new Date(order.deliveryDate).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-gray-500">Assigned:</span>
              <span className="text-gray-900">
                {order.assignedTo || "N/A"}
              </span>
            </div>
          </div>
        </div>

        {/* Fabric */}
        {order.fabrics?.length > 0 && (
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">
              Fabric Details
            </h2>

            <div className="space-y-2">
              {order.fabrics.map((f, i) => (
                <div
                  key={i}
                  className="grid grid-cols-3 text-sm border border-gray-200 rounded-lg px-4 py-2"
                >
                  <span>{f.fabricName}</span>
                  <span>{f.quantity} × {f.unitPrice}</span>
                  <span className="text-right font-medium">
                    Rs {f.total}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-right mt-3 text-sm font-medium text-gray-900">
              Fabric Total: Rs {order.fabricTotal}
            </p>
          </div>
        )}

        {/* Stitching */}
        {order.orderType !== "Fabric" && (
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">
              Stitching
            </h2>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-gray-500 text-xs">Suites</p>
                <p className="font-medium">{order.noOfSuites}</p>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-gray-500 text-xs">Unit Price</p>
                <p className="font-medium">{order.stitchingUnitPrice}</p>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-gray-500 text-xs">Total</p>
                <p className="font-medium">{order.stitchingTotal}</p>
              </div>
            </div>
          </div>
        )}

        {/* Payment */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-sm font-medium text-gray-900 mb-6">Payment</h2>

          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg text-center">
              <p className="text-xs text-gray-500">Total</p>
              <p className="font-medium">Rs {order.totalAmount}</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg text-center">
              <p className="text-xs text-gray-500">Paid</p>
              <p className="font-medium">Rs {order.paidAmount}</p>
            </div>

            <div className="bg-red-50 p-3 rounded-lg text-center">
              <p className="text-xs text-red-500">Remaining</p>
              <p className="font-medium text-red-600">
                Rs {order.remainingBalance}
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div>
            <h2 className="text-sm font-medium text-gray-900 mb-4">
              Notes
            </h2>

            <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
              {order.notes}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-end pt-4">
          <button
            onClick={() => navigate("/order")}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;