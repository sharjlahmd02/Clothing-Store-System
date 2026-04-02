import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Save,
  User,
  Package,
  Calendar,
  DollarSign,
  CreditCard,
  Ruler,
  CheckCircle,
  X,
  ChevronDown,
  Search,
  Plus,
  Minus,
} from "lucide-react";
import api from "../services/api";
import { showSuccess, showError } from "../utils/toast";

const OrderForm = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    customer: "", // ObjectId reference
    orderType: "",
    measurementId: "", // Only for stitching orders
    fabrics: [
      {
        fabricName: "",
        quantity: "",
        unitPrice: "",
        totalPrice: "",
      },
    ],
    noOfSuites: "",
    stitchingUnitPrice: "",
    stitchingTotal: "",
    totalAmount: "",
    deliveryDate: "",
    assignedTo: "",
    status: "Pending",
    orderNotes: "",
  });

  const [errors, setErrors] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMeasurementOpen, setIsMeasurementOpen] = useState(false);
  const [measurementSearch, setMeasurementSearch] = useState("");
  const dropdownRef = useRef(null);
  const measurementDropdownRef = useRef(null);

  // Fetch all customers for the dropdown
  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const response = await api.get("/customer");
      return response.data.data || response.data;
    },
    staleTime: 300000, // 5 minutes
  });

  // Fetch measurements for the selected customer (only when customer is selected)
  const { data: measurements = [] } = useQuery({
    queryKey: ["measurements", formData.customer],
    queryFn: async () => {
      if (!formData.customer) return [];
      const response = await api.get(
        `/measurement?customerId=${formData.customer}`,
      );
      return response.data.data || response.data;
    },
    enabled: !!formData.customer,
    staleTime: 300000, // 5 minutes
  });

  // Filter customers based on search term
  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm),
  );

  // Filter measurements based on search term
  const filteredMeasurements = measurements.filter(
    (measurement) =>
      measurement.customer?.name
        ?.toLowerCase()
        .includes(measurementSearch.toLowerCase()) ||
      measurement.customer?.phone?.includes(measurementSearch),
  );

  // Fetch order data if editing
  const { data: orderData, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const response = await api.get(`/order/${id}`);
      return response.data.data || response.data;
    },
    enabled: isEditing,
  });

  useEffect(() => {
    if (orderData) {
      setFormData({
        customer: orderData.customer?._id || orderData.customer || "",
        orderType: orderData.orderType || "",
        measurementId: orderData.measurement || "",
        fabrics: orderData.fabrics || [
          {
            fabricName: "",
            quantity: "",
            unitPrice: "",
            totalPrice: "",
          },
        ],
        noOfSuites: orderData.noOfSuites || "",
        stitchingUnitPrice: orderData.stitchingUnitPrice || "",
        stitchingTotal: orderData.stitchingTotal || "",
        totalAmount: orderData.totalAmount || "",
        deliveryDate: orderData.deliveryDate
          ? new Date(orderData.deliveryDate).toISOString().split("T")[0]
          : "",
        assignedTo: orderData.assignedTo || "",
        status: orderData.status || "Pending",
        orderNotes: orderData.orderNotes || "",
      });

      // Find the selected customer for display
      const customer = customers.find(
        (c) => c._id === (orderData.customer?._id || orderData.customer),
      );
      setSelectedCustomer(customer);
    }
  }, [orderData, customers]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
      if (
        measurementDropdownRef.current &&
        !measurementDropdownRef.current.contains(event.target)
      ) {
        setIsMeasurementOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Mutation for creating/updating order
  const mutation = useMutation({
    mutationFn: isEditing
      ? (data) => api.put(`/order/${id}`, data)
      : (data) => api.post("/order", data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      if (isEditing) {
        queryClient.invalidateQueries({ queryKey: ["order", id] });
      }
      showSuccess(
        data?.data?.message ||
          `Order ${isEditing ? "updated" : "created"} successfully!`,
      );
      navigate("/order");
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        `Failed to ${isEditing ? "update" : "create"} order`;
      showError(errorMessage);
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Handle order type changes
    if (name === "orderType") {
      // If switching to a stitching-related order, ensure measurement is selected if available
      if (
        (value === "Stitching" || value === "Both") &&
        measurements.length > 0 &&
        !prev.measurementId
      ) {
        setFormData((prev) => ({
          ...prev,
          measurementId: measurements[0]._id,
        }));
      } else if (value === "Fabric") {
        // If switching to fabric-only, clear measurement
        setFormData((prev) => ({
          ...prev,
          measurementId: "",
        }));
      }
    }

    // Real-time validation for numeric fields
    if (["noOfSuites", "stitchingUnitPrice"].includes(name)) {
      let newError = "";

      if (value !== "") {
        const numValue = parseFloat(value);

        if (isNaN(numValue)) {
          newError = `Please enter a valid number for ${name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}`;
        } else if (numValue < 0) {
          newError = `${name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())} cannot be negative`;
        }
      }

      setErrors((prev) => ({
        ...prev,
        [name]: newError,
      }));
    }
  };

  const handleCustomerSelect = (customer) => {
    setFormData((prev) => ({
      ...prev,
      customer: customer._id,
    }));

    setSelectedCustomer(customer);
    setIsOpen(false);
    setSearchTerm("");

    // Clear error when user selects customer
    if (errors.customer) {
      setErrors((prev) => ({
        ...prev,
        customer: "",
      }));
    }
  };

  const handleFabricChange = (index, field, value) => {
    const newFabrics = [...formData.fabrics];
    newFabrics[index][field] = value;

    // Calculate total price for this fabric
    if (field === "quantity" || field === "unitPrice") {
      const quantity = parseFloat(newFabrics[index].quantity) || 0;
      const unitPrice = parseFloat(newFabrics[index].unitPrice) || 0;
      newFabrics[index].totalPrice = (quantity * unitPrice).toString();
    }

    setFormData((prev) => ({
      ...prev,
      fabrics: newFabrics,
    }));

    // Calculate totals
    calculateTotals(newFabrics);
  };

  const addFabricRow = () => {
    setFormData((prev) => ({
      ...prev,
      fabrics: [
        ...prev.fabrics,
        {
          fabricName: "",
          quantity: "",
          unitPrice: "",
          totalPrice: "",
        },
      ],
    }));
  };

  const removeFabricRow = (index) => {
    if (formData.fabrics.length > 1) {
      const newFabrics = [...formData.fabrics];
      newFabrics.splice(index, 1);
      setFormData((prev) => ({
        ...prev,
        fabrics: newFabrics,
      }));
      calculateTotals(newFabrics);
    }
  };

  const calculateTotals = (fabrics = formData.fabrics) => {
    // Calculate fabric total
    const fabricTotal = fabrics.reduce((sum, fabric) => {
      const totalPrice = parseFloat(fabric.totalPrice) || 0;
      return sum + totalPrice;
    }, 0);

    // Calculate stitching total
    const noOfSuites = parseFloat(formData.noOfSuites) || 0;
    const stitchingUnitPrice = parseFloat(formData.stitchingUnitPrice) || 0;
    const stitchingTotal = noOfSuites * stitchingUnitPrice;

    const totalAmount = fabricTotal + stitchingTotal;

    setFormData((prev) => ({
      ...prev,
      fabricTotal: fabricTotal.toString(),
      stitchingTotal: stitchingTotal.toString(),
      totalAmount: totalAmount.toString(),
    }));
  };

  // Recalculate totals when relevant fields change
  useEffect(() => {
    calculateTotals();
  }, [formData.noOfSuites, formData.stitchingUnitPrice]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.customer) {
      newErrors.customer = "Customer is required";
    }

    if (!formData.orderType) {
      newErrors.orderType = "Order type is required";
    }

    // Validate fabrics (always required)
    if (formData.orderType === "Fabric" || formData.orderType === "Both") {
      formData.fabrics.forEach((fabric, index) => {
        if (!fabric.fabricName) {
          newErrors[`fabricName-${index}`] = "Fabric name is required";
        }
        if (!fabric.quantity) {
          newErrors[`quantity-${index}`] = "Quantity is required";
        } else if (
          isNaN(parseFloat(fabric.quantity)) ||
          parseFloat(fabric.quantity) <= 0
        ) {
          newErrors[`quantity-${index}`] =
            "Please enter a valid positive quantity";
        }
        if (!fabric.unitPrice) {
          newErrors[`unitPrice-${index}`] = "Unit price is required";
        } else if (
          isNaN(parseFloat(fabric.unitPrice)) ||
          parseFloat(fabric.unitPrice) < 0
        ) {
          newErrors[`unitPrice-${index}`] = "Please enter a valid unit price";
        }
      });
    }

    // Conditional validation based on order type
    if (formData.orderType === "Stitching" || formData.orderType === "Both") {
      if (!formData.measurementId) {
        newErrors.measurementId =
          "Measurement is required for stitching orders";
      }

      if (!formData.noOfSuites) {
        newErrors.noOfSuites = "Number of suites is required";
      } else if (
        isNaN(parseFloat(formData.noOfSuites)) ||
        parseFloat(formData.noOfSuites) <= 0
      ) {
        newErrors.noOfSuites = "Please enter a valid number of suites";
      }

      if (!formData.stitchingUnitPrice) {
        newErrors.stitchingUnitPrice = "Stitching unit price is required";
      } else if (
        isNaN(parseFloat(formData.stitchingUnitPrice)) ||
        parseFloat(formData.stitchingUnitPrice) < 0
      ) {
        newErrors.stitchingUnitPrice =
          "Please enter a valid stitching unit price";
      }
    }

    // as they are automatically calculated

    if (!formData.deliveryDate) {
      newErrors.deliveryDate = "Delivery date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError("Please fill in all required fields before submitting.");
      return;
    }

    const mapOrderType = {
      Fabric: "Fabric",
      Stitching: "Stitching",
      Both: "Both",
    };

    // Prepare the order data according to the backend model
    const orderDataToSend = {
      customer: formData.customer,
      orderType: mapOrderType[formData.orderType],
      measurement:
        formData.orderType === "Stitching" || formData.orderType === "Both"
          ? formData.measurementId
          : undefined,
      fabrics: formData.fabrics.map((fabric) => ({
        fabricName: fabric.fabricName,
        quantity: parseFloat(fabric.quantity) || 0,
        unitPrice: parseFloat(fabric.unitPrice) || 0,
        totalPrice: parseFloat(fabric.totalPrice) || 0,
      })),
      noOfSuites: parseInt(formData.noOfSuites) || 0,
      stitchingUnitPrice: parseFloat(formData.stitchingUnitPrice) || 0,
      stitchingTotal: parseFloat(formData.stitchingTotal) || 0,
      totalAmount: parseFloat(formData.totalAmount) || 0,
      deliveryDate: formData.deliveryDate,
      assignedTo: formData.assignedTo,
      status: formData.status || "Pending",
      orderNotes: formData.orderNotes || "",
    };

    try {
      await mutation.mutateAsync(orderDataToSend);
    } catch (error) {
      console.error("Error saving order:", error);
    }
  };

  if (isEditing && isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading order details...</p>
      </div>
    );
  }

  const selectedMeasurement = measurements.find(
    (m) => m._id === formData.measurementId,
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/order")}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-4 transition"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </button>

        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
          {isEditing ? "Edit Order" : "New Order"}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          {isEditing ? "Update order details." : "Add new order for customer."}
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Customer */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">Customer</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Customer Dropdown */}
              <div ref={dropdownRef} className="relative">
                <div
                  onClick={() => setIsOpen(!isOpen)}
                  className={`w-full px-4 py-2.5 text-sm border rounded-lg flex justify-between items-center cursor-pointer ${
                    errors.customer ? "border-gray-400" : "border-gray-200"
                  }`}
                >
                  <span className="text-gray-700">
                    {selectedCustomer
                      ? `${selectedCustomer.name} - ${selectedCustomer.phone}`
                      : "Select customer"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>

                {isOpen && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div className="p-2 border-b border-gray-100">
                      <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                          className="w-full pl-8 pr-2 py-2 text-sm border border-gray-200 rounded-md"
                          placeholder="Search..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="max-h-48 overflow-auto">
                      {filteredCustomers.map((c) => (
                        <div
                          key={c._id}
                          onClick={() => handleCustomerSelect(c)}
                          className="px-4 py-2 text-sm hover:bg-gray-50 cursor-pointer"
                        >
                          {c.name} - {c.phone}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Order Type */}
              <select
                name="orderType"
                value={formData.orderType}
                onChange={handleChange}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg"
              >
                <option value="">Select order type</option>
                <option value="Fabric">Fabric Only</option>
                <option value="Stitching">Stitching Only</option>
                <option value="Both">Both</option>
              </select>
            </div>

            {errors.customer && (
              <p className="mt-1 text-xs text-red-500">{errors.customer}</p>
            )}
          </div>

          {/* Measurement */}
          {(formData.orderType === "Stitching" ||
            formData.orderType === "Both") && (
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-sm font-medium text-gray-900 mb-6">
                Measurement
              </h2>

              <div ref={measurementDropdownRef} className="relative">
                <div
                  onClick={() => {
                    if (!formData.customer || measurements.length === 0) return;
                    setIsMeasurementOpen(!isMeasurementOpen);
                  }}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg flex justify-between items-center cursor-pointer"
                >
                  <span>
                    {selectedMeasurement
                      ? `${selectedMeasurement.customer?.name} - ${selectedMeasurement.customer?.phone}`
                      : "Select measurement"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>

                {isMeasurementOpen && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div className="max-h-48 overflow-auto">
                      {filteredMeasurements.map((m) => (
                        <div
                          key={m._id}
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              measurementId: m._id,
                            }));
                            setIsMeasurementOpen(false);
                          }}
                          className="px-4 py-2 text-sm hover:bg-gray-50 cursor-pointer"
                        >
                          {m.customer?.name} - {m.customer?.phone}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {errors.measurementId && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.measurementId}
                </p>
              )}
            </div>
          )}

          {/* Fabric */}
          {(formData.orderType === "Fabric" ||
            formData.orderType === "Both") && (
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-sm font-medium text-gray-900 mb-6">
                Fabric Details
              </h2>

              <div className="space-y-3">
                {formData.fabrics.map((fabric, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-2 md:grid-cols-4 gap-3"
                  >
                    <input
                      type="text"
                      value={fabric.fabricName}
                      onChange={(e) =>
                        handleFabricChange(index, "fabricName", e.target.value)
                      }
                      placeholder="Fabric"
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                    />

                    <input
                      type="number"
                      value={fabric.quantity}
                      onChange={(e) =>
                        handleFabricChange(index, "quantity", e.target.value)
                      }
                      placeholder="Qty"
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                    />

                    <input
                      type="number"
                      value={fabric.unitPrice}
                      onChange={(e) =>
                        handleFabricChange(index, "unitPrice", e.target.value)
                      }
                      placeholder="Price"
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                    />

                    <input
                      type="text"
                      value={fabric.totalPrice}
                      readOnly
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={addFabricRow}
                  className="px-3 py-2 text-sm bg-gray-900 text-white rounded-lg"
                >
                  + Add
                </button>

                {formData.fabrics.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFabricRow(formData.fabrics.length - 1)}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Stitching */}
          {(formData.orderType === "Stitching" ||
            formData.orderType === "Both") && (
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-sm font-medium text-gray-900 mb-6">
                Stitching
              </h2>

              <div className="grid grid-cols-3 gap-4">
                <input
                  type="number"
                  name="noOfSuites"
                  value={formData.noOfSuites}
                  onChange={handleChange}
                  placeholder="Suites"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                />

                <input
                  type="number"
                  name="stitchingUnitPrice"
                  value={formData.stitchingUnitPrice}
                  onChange={handleChange}
                  placeholder="Unit Price"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                />

                <input
                  type="text"
                  value={formData.stitchingTotal}
                  readOnly
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
                />
              </div>
            </div>
          )}

          {/* Total */}
          <div>
            <input
              type="text"
              value={formData.totalAmount}
              readOnly
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50"
            />
          </div>

          {/* Delivery */}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="date"
              name="deliveryDate"
              value={formData.deliveryDate}
              onChange={handleChange}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            />

            <input
              type="text"
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              placeholder="Assigned to"
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            />
          </div>

          {/* Status */}
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Notes */}
          <textarea
            name="orderNotes"
            value={formData.orderNotes}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
          />

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-6">
            <button
              type="button"
              onClick={() => navigate("/order")}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-5 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
            >
              {mutation.isPending ? "Saving..." : isEditing ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;
