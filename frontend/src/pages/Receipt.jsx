import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import api from "../services/api";
import logo from "../assets/images/ms_logo.png";

const Receipt = () => {
  const { orderId } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["receipt", orderId],
    queryFn: async () => {
      const res = await api.get(`/receipt/${orderId}`);
      return res.data.data;
    },
  });

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Enter") window.print();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-80">Loading...</div>
    );
  }

  if (!data) return <p>No receipt found</p>;

  const { customer, orderDetails, summary, receiptDate, orderId: oid } = data;

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-6 flex justify-between items-center print:hidden">
          <div>
            <h1 className="text-xl font-semibold">Receipt</h1>
            <p className="text-[11px] text-gray-500">
              {new Date(receiptDate).toLocaleString()}
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg flex items-center text-[11px]"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </button>
        </div>

        {/* Receipt */}
        <div className="receipt-print bg-white border border-gray-200 rounded-xl p-4 print:p-2 print:border-none print:shadow-none font-mono">
          {/* Logo & Shop Info */}
          <div className="text-center mb-3">
            <div className="flex justify-center mb-2">
              <img
                src={logo}
                alt="Tailor Logo"
                className="h-10 w-auto"
              />
            </div>
            {/* <h2 className="font-semibold text-lg">Sunrise Tailors And Clothes</h2> */}
            <p className="text-xs text-gray-500">
              Shop#00, Rimjhim Tower, Near Safora Chorangi
            </p>
            <p className="text-xs text-gray-500">Contact: 03423384767</p>
          </div>

          <div className="border-t border-dashed border-gray-300 my-1"></div>

          {/* Customer */}
          <div className="text-[11px] space-y-0.5 font-mono">
            <p>
              <strong>{customer.name}</strong>
            </p>
            <p>{customer.phone}</p>
          </div>

          <div className="border-t border-dashed border-gray-300 my-1"></div>

          {/* Meta */}
          <div className="text-xs space-y-0.5 font-mono">
            <p>Order ID: {oid}</p>
            <p>Status: {orderDetails.status}</p>
            <p>Type: {orderDetails.orderType}</p>
            <p>
              Delivery:{" "}
              {new Date(orderDetails.deliveryDate).toLocaleDateString()}
            </p>
          </div>

          <div className="border-t border-dashed border-gray-300 my-1"></div>

          {/* Fabric Section */}
          {orderDetails.fabrics?.length > 0 && (
            <>
              <p className="text-xs font-semibold mb-1 font-mono">Fabric</p>
              {orderDetails.fabrics.map((item, i) => (
                <div key={i} className="flex justify-between text-[11px] font-mono">
                  <span>
                    {item.name} ({item.quantity} × {item.unitPrice})
                  </span>
                  <span>{item.total}</span>
                </div>
              ))}
              <div className="flex justify-between text-[11px] mt-1 font-medium font-mono">
                <span>Fabric Total</span>
                <span>{orderDetails.fabricTotal}</span>
              </div>
              <div className="border-t border-dashed border-gray-300 my-1"></div>
            </>
          )}

          {/* Stitching Section */}
          {orderDetails.noOfSuitesForStitch > 0 && (
            <>
              <p className="text-xs font-semibold mb-1 font-mono">Stitching</p>
              <div className="flex justify-between text-[11px] font-mono">
                <span>
                  {orderDetails.noOfSuitesForStitch} ×{" "}
                  {orderDetails.stitchingUnitPrice}
                </span>
                <span>{orderDetails.stitchingTotal}</span>
              </div>
              <div className="border-t border-dashed border-gray-300 my-1"></div>
            </>
          )}

          {/* Totals */}
          <div className="text-[11px] space-y-0.5 font-mono">
            <div className="flex justify-between">
              <span>Total</span>
              <span>{summary.totalAmount}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid</span>
              <span>{summary.totalPaid}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Remaining</span>
              <span>{summary.remainingBalance}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-gray-300 my-1"></div>

          {/* Footer & Disclaimer */}
          <div className="text-xs text-gray-500 mt-2 space-y-0.5 font-mono">
            <p className="font-medium">Disclaimer:</p>

            <ul className="list-disc list-inside space-y-0.5">
              <li>Electricity fluctuations may affect delivery time.</li>
              <li>Please collect your clothes within 60 days.</li>
              <li>
                After 60 days, we are not responsible for any loss or damage.
              </li>
            </ul>

            <p className="text-center mt-2">Thank you!</p>
          </div>
        </div>
      </div>

      {/* Print Style */}
      <style>
        {`
        @media print {
          body * {
            visibility: hidden;
          }
          .receipt-print,
          .receipt-print * {
            visibility: visible;
          }
          .receipt-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm;
            max-width: 80mm;
            font-size: 11px;
            line-height: 1.4;
          }
          @page {
            size: 80mm auto;
            margin: 0;
          }
        }
        `}
      </style>
    </div>
  );
};

export default Receipt;
