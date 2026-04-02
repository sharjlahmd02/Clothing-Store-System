import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import * as XLSX from "xlsx-js-style";

const CustomerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  //  States
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");

  const [paymentSearch, setPaymentSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [activeTab, setActiveTab] = useState("orders");

  //  Fetch Data
  const { data, isLoading } = useQuery({
    queryKey: ["customer-profile", id],
    queryFn: async () => {
      const res = await api.get(`/customer/${id}/profile`);
      return res.data.data;
    },
  });

  //  Filter Orders
  const filteredOrders = useMemo(() => {
    if (!data) return [];

    return data.orders.filter((o) => {
      const matchSearch = o.orderInfo.orderId
        .toLowerCase()
        .includes(orderSearch.toLowerCase());

      const matchStatus = orderStatus
        ? o.orderInfo.status === orderStatus
        : true;

      return matchSearch && matchStatus;
    });
  }, [data, orderSearch, orderStatus]);

  //  Filter Payments
  const filteredPayments = useMemo(() => {
    if (!data) return [];

    return data.paymentHistory.filter((p) => {
      const matchSearch = p.paymentId
        ?.toLowerCase()
        .includes(paymentSearch.toLowerCase());

      const matchDate = dateFilter
        ? new Date(p.date).toISOString().slice(0, 10) === dateFilter
        : true;

      return matchSearch && matchDate;
    });
  }, [data, paymentSearch, dateFilter]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-80">Loading...</div>
    );
  }

  if (!data) return <p>No data found</p>;

  const { customer, summary } = data;

  //export orders
  const exportOrders = () => {
    if (filteredOrders.length === 0) {
      alert("No order history to export");
      return;
    }

    const sheetData = [
      [
        "Type",
        "Status",
        "Fabrics",
        "Stitching",
        "Total (Rs)",
        "Paid (Rs)",
        "Remaining (Rs)",
        "Delivery Date",
      ],
      ...filteredOrders.map((o) => {
        const fabrics = o.fabrics
          .map((f) => `${f.fabricName} (${f.quantity})`)
          .join(", ");

        const stitching =
          o.stitching.noOfSuites > 0
            ? `${o.stitching.noOfSuites} × ${o.stitching.stitchingUnitPrice}`
            : "-";

        return [
          o.orderInfo.orderType,
          o.orderInfo.status,
          fabrics || "-",
          stitching,
          o.orderInfo.totalAmount,
          o.orderInfo.paidAmount,
          o.orderInfo.remainingBalance,
          new Date(o.orderInfo.deliveryDate).toLocaleDateString(),
        ];
      }),
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);

    const headerStyle = {
      font: {
        bold: true,
        color: { rgb: "FFFFFF" },
        sz: 12,
        name: "Calibri",
      },
      fill: {
        patternType: "solid",
        fgColor: { rgb: "111827" }, // dark slate
      },
      alignment: {
        horizontal: "center",
        vertical: "center",
        wrapText: true,
      },
      border: {
        top: { style: "thin", color: { rgb: "374151" } },
        bottom: { style: "thin", color: { rgb: "374151" } },
        left: { style: "thin", color: { rgb: "374151" } },
        right: { style: "thin", color: { rgb: "374151" } },
      },
    };

    const evenRowStyle = {
      fill: {
        patternType: "solid",
        fgColor: { rgb: "F9FAFB" }, // very light gray
      },
    };

    const oddRowStyle = {
      fill: {
        patternType: "solid",
        fgColor: { rgb: "FFFFFF" },
      },
    };

    const normalCellStyle = {
      font: {
        name: "Calibri",
        sz: 11,
        color: { rgb: "111827" },
      },
      alignment: {
        vertical: "center",
        horizontal: "left",
        wrapText: true,
      },
      border: {
        top: { style: "thin", color: { rgb: "E5E7EB" } },
        bottom: { style: "thin", color: { rgb: "E5E7EB" } },
        left: { style: "thin", color: { rgb: "E5E7EB" } },
        right: { style: "thin", color: { rgb: "E5E7EB" } },
      },
    };

    sheetData[0].forEach((_, colIndex) => {
      const cell = XLSX.utils.encode_cell({ r: 0, c: colIndex });
      ws[cell].s = headerStyle;
    });

    // Better column widths
    ws["!cols"] = [
      { wch: 18 }, // Type
      { wch: 18 }, // Status
      { wch: 45 }, // Fabrics
      { wch: 25 }, // Stitching
      { wch: 16 }, // Total
      { wch: 16 }, // Paid
      { wch: 18 }, // Remaining
      { wch: 20 }, // Delivery
    ];

    // Slightly taller header row
    ws["!rows"] = [{ hpt: 28 }];

    // Apply styling to all rows
    filteredOrders.forEach((o, i) => {
      const rowIndex = i + 1;

      // make data rows taller
      if (!ws["!rows"][rowIndex]) ws["!rows"][rowIndex] = {};
      ws["!rows"][rowIndex].hpt = 24;

      for (let col = 0; col < sheetData[0].length; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: rowIndex, c: col });

        if (!ws[cellRef]) continue;

        ws[cellRef].s = {
          ...normalCellStyle,
          ...(rowIndex % 2 === 0 ? evenRowStyle : oddRowStyle),
        };
      }

      // Status badge-like styling
      const statusCell = XLSX.utils.encode_cell({ r: rowIndex, c: 1 });

      if (o.orderInfo.status === "completed") {
        ws[statusCell].s = {
          ...ws[statusCell].s,
          font: { bold: true, color: { rgb: "166534" } },
          fill: {
            patternType: "solid",
            fgColor: { rgb: "DCFCE7" },
          },
          alignment: { horizontal: "center", vertical: "center" },
        };
      } else if (o.orderInfo.status === "in_progress") {
        ws[statusCell].s = {
          ...ws[statusCell].s,
          font: { bold: true, color: { rgb: "92400E" } },
          fill: {
            patternType: "solid",
            fgColor: { rgb: "FEF3C7" },
          },
          alignment: { horizontal: "center", vertical: "center" },
        };
      } else {
        ws[statusCell].s = {
          ...ws[statusCell].s,
          font: { bold: true, color: { rgb: "991B1B" } },
          fill: {
            patternType: "solid",
            fgColor: { rgb: "FEE2E2" },
          },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }

      // Paid amount styling
      const paidCell = XLSX.utils.encode_cell({ r: rowIndex, c: 5 });

      ws[paidCell].s = {
        ...ws[paidCell].s,
        font: {
          bold: true,
          color: { rgb: o.orderInfo.paidAmount > 0 ? "15803D" : "6B7280" },
        },
        alignment: { horizontal: "right", vertical: "center" },
      };

      // Remaining amount styling
      const remainingCell = XLSX.utils.encode_cell({ r: rowIndex, c: 6 });

      ws[remainingCell].s = {
        ...ws[remainingCell].s,
        font: {
          bold: true,
          color: {
            rgb: o.orderInfo.remainingBalance > 0 ? "DC2626" : "15803D",
          },
        },
        fill:
          o.orderInfo.remainingBalance > 0
            ? {
                patternType: "solid",
                fgColor: { rgb: "FEF2F2" },
              }
            : {
                patternType: "solid",
                fgColor: { rgb: "ECFDF5" },
              },
        alignment: { horizontal: "right", vertical: "center" },
      };

      // Total column bold + right aligned
      const totalCell = XLSX.utils.encode_cell({ r: rowIndex, c: 4 });

      ws[totalCell].s = {
        ...ws[totalCell].s,
        font: { bold: true, color: { rgb: "111827" } },
        alignment: { horizontal: "right", vertical: "center" },
      };

      // Delivery date center align
      const deliveryCell = XLSX.utils.encode_cell({ r: rowIndex, c: 7 });

      ws[deliveryCell].s = {
        ...ws[deliveryCell].s,
        alignment: { horizontal: "center", vertical: "center" },
      };
    });

    // Freeze header row
    ws["!freeze"] = {
      xSplit: 0,
      ySplit: 1,
    };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");

    XLSX.writeFile(
      wb,
      `${customer?.name || "customer"}_Orders_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`,
    );
  };

  const exportPayments = () => {
    if (filteredPayments.length === 0) {
      alert("No payment history to export");
      return;
    }

    const sheetData = [
      ["Amount (Rs)", "Date"],
      ...filteredPayments.map((p) => [
        p.amount,
        new Date(p.date).toLocaleDateString(),
      ]),
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);

    //  Header Style (same as orders)
    const headerStyle = {
      font: {
        bold: true,
        color: { rgb: "FFFFFF" },
        sz: 12,
        name: "Calibri",
      },
      fill: {
        patternType: "solid",
        fgColor: { rgb: "111827" },
      },
      alignment: {
        horizontal: "center",
        vertical: "center",
      },
      border: {
        top: { style: "thin", color: { rgb: "374151" } },
        bottom: { style: "thin", color: { rgb: "374151" } },
        left: { style: "thin", color: { rgb: "374151" } },
        right: { style: "thin", color: { rgb: "374151" } },
      },
    };

    sheetData[0].forEach((_, colIndex) => {
      const cell = XLSX.utils.encode_cell({ r: 0, c: colIndex });
      ws[cell].s = headerStyle;
    });

    //  Column widths
    ws["!cols"] = [
      { wch: 20 }, // Amount
      { wch: 20 }, // Date
    ];

    //  Row heights
    ws["!rows"] = [{ hpt: 28 }];

    const evenRowStyle = {
      fill: { patternType: "solid", fgColor: { rgb: "F9FAFB" } },
    };

    const oddRowStyle = {
      fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
    };

    const baseCellStyle = {
      font: {
        name: "Calibri",
        sz: 11,
        color: { rgb: "111827" },
      },
      alignment: {
        vertical: "center",
      },
      border: {
        top: { style: "thin", color: { rgb: "E5E7EB" } },
        bottom: { style: "thin", color: { rgb: "E5E7EB" } },
        left: { style: "thin", color: { rgb: "E5E7EB" } },
        right: { style: "thin", color: { rgb: "E5E7EB" } },
      },
    };

    //  Apply row styling
    filteredPayments.forEach((p, i) => {
      const rowIndex = i + 1;

      // Row height
      if (!ws["!rows"][rowIndex]) ws["!rows"][rowIndex] = {};
      ws["!rows"][rowIndex].hpt = 24;

      for (let col = 0; col < 2; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: rowIndex, c: col });

        if (!ws[cellRef]) continue;

        ws[cellRef].s = {
          ...baseCellStyle,
          ...(rowIndex % 2 === 0 ? evenRowStyle : oddRowStyle),
        };
      }

      //  Amount styling (GREEN highlight)
      const amountCell = XLSX.utils.encode_cell({ r: rowIndex, c: 0 });

      ws[amountCell].s = {
        ...ws[amountCell].s,
        font: {
          bold: true,
          color: { rgb: "15803D" }, // green
        },
        alignment: { horizontal: "right", vertical: "center" },
        fill: {
          patternType: "solid",
          fgColor: { rgb: "ECFDF5" }, // light green bg
        },
      };

      //  Date styling (centered)
      const dateCell = XLSX.utils.encode_cell({ r: rowIndex, c: 1 });

      ws[dateCell].s = {
        ...ws[dateCell].s,
        alignment: { horizontal: "center", vertical: "center" },
      };
    });

    //  Freeze header
    ws["!freeze"] = {
      xSplit: 0,
      ySplit: 1,
    };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Payments");

    XLSX.writeFile(
      wb,
      `${customer?.name || "customer"}_Payments_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`,
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* 🔙 Header */}
      <div>
        <button
          onClick={() => navigate("/customer")}
          className="text-sm text-gray-500 hover:text-gray-900 mb-3 transition"
        >
          ← Back
        </button>

        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
          Customer Profile
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          View customer orders, payments and summary.
        </p>
      </div>

      {/* 👤 Customer Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900">{customer.name}</h2>

        <div className="mt-2 space-y-1 text-sm text-gray-500">
          <p>{customer.phone}</p>
          <p>{customer.address}</p>
        </div>
      </div>

      {/* 📊 Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">Total Orders</p>
          <p className="text-xl font-semibold text-gray-900 mt-1">
            {summary.totalOrders}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">Total Amount</p>
          <p className="text-xl font-semibold text-gray-900 mt-1">
            Rs {summary.totalAmount.toFixed(2)}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">Remaining Balance</p>
          <p className="text-xl font-semibold text-red-600 mt-1">
            Rs {summary.totalRemaining.toFixed(2)}
          </p>
        </div>
      </div>

      {/* 🧭 Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl">
        {/* Tab Header */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition ${
              activeTab === "orders"
                ? "text-gray-900 border-b-2 border-gray-900 bg-gray-50"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Orders
          </button>

          <button
            onClick={() => setActiveTab("payments")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition ${
              activeTab === "payments"
                ? "text-gray-900 border-b-2 border-gray-900 bg-gray-50"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Payments
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-5">
          {/* ================= ORDERS TAB ================= */}
          {activeTab === "orders" && (
            <>
              {/* Header */}
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-medium text-gray-900">Orders</h2>

                <button
                  onClick={exportOrders}
                  disabled={filteredOrders.length === 0}
                  className="px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                >
                  Export
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  placeholder="Search Order ID..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg w-full"
                />

                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>

              {/* Table */}
              <div className="overflow-auto rounded-lg border border-gray-100">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left">Type</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Fabrics</th>
                      <th className="px-4 py-3 text-left">Stitching</th>
                      <th className="px-4 py-3 text-left">Total</th>
                      <th className="px-4 py-3 text-left">Paid</th>
                      <th className="px-4 py-3 text-left">Remaining</th>
                      <th className="px-4 py-3 text-left">Delivery</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredOrders.map((o, index) => {
                      const fabricsText = o.fabrics
                        .map((f) => `${f.fabricName} (${f.quantity})`)
                        .join(", ");

                      const stitching = o.stitching;

                      return (
                        <tr
                          key={index}
                          className="border-t hover:bg-gray-50 transition cursor-pointer"
                          onClick={() =>
                            navigate(`/order/${o.orderInfo.orderId}`)
                          }
                        >
                          {/* Type */}
                          <td className="px-4 py-3 font-medium">
                            {o.orderInfo.orderType}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 text-xs bg-gray-100 rounded-full capitalize">
                              {o.orderInfo.status.replace("_", " ")}
                            </span>
                          </td>

                          {/* Fabrics */}
                          <td className="px-4 py-3 text-gray-600">
                            {fabricsText || "—"}
                          </td>

                          {/* Stitching */}
                          <td className="px-4 py-3 text-gray-600">
                            {stitching.noOfSuites > 0
                              ? `${stitching.noOfSuites} × ${stitching.stitchingUnitPrice}`
                              : "—"}
                          </td>

                          {/* Total */}
                          <td className="px-4 py-3 font-medium">
                            Rs {o.orderInfo.totalAmount}
                          </td>

                          {/* Paid */}
                          <td className="px-4 py-3 text-green-600">
                            Rs {o.orderInfo.paidAmount}
                          </td>

                          {/* Remaining */}
                          <td className="px-4 py-3 text-red-500 font-medium">
                            Rs {o.orderInfo.remainingBalance}
                          </td>

                          {/* Delivery */}
                          <td className="px-4 py-3 text-gray-500">
                            {new Date(
                              o.orderInfo.deliveryDate,
                            ).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filteredOrders.length === 0 && (
                  <div className="text-center py-10 text-gray-500 text-sm">
                    No order history found
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= PAYMENTS TAB ================= */}
          {activeTab === "payments" && (
            <>
              {/* Header */}
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-medium text-gray-900">Payments</h2>

                <button
                  onClick={exportPayments}
                  disabled={filteredPayments.length === 0}
                  className="px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                >
                  Export
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  placeholder="Search Payment ID..."
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg w-full"
                />

                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg"
                />
              </div>

              {/* Table */}
              <div className="overflow-auto rounded-lg border border-gray-100">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left">Amount</th>
                      <th className="px-4 py-3 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((p, index) => (
                      <tr key={index} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3 text-green-600 font-medium">
                          Rs {p.amount}
                        </td>

                        <td className="px-4 py-3 text-sm">
                          <div className="text-gray-900">
                            {new Date(p.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                          <div className="text-xs text-gray-400">
                            {new Date(p.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredPayments.length === 0 && (
                  <div className="text-center py-10 text-gray-500 text-sm">
                    No payment history found
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
