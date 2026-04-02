import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Save,
  User,
  Ruler,
  CheckCircle,
  X,
  ChevronDown,
  Search,
} from "lucide-react";
import api from "../services/api";
import { showSuccess, showError } from "../utils/toast";

const MeasurementForm = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    customer: "",
    customerName: "",
    phone: "",
    kameezLambai: "",
    aasteen: "",
    teera: "",
    chorai: "",
    kalarType: "",
    shalwarType: "",
    shalwarLambai: "",
    paancha: "",
    shalwarPocket: "",
    shalwarGhair: "",
    silaiType: "",
    damanType: "",
    kuffType: "",
    extraDetails: "",
  });

  const [errors, setErrors] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const stitchingOptions = {
    silaiType: ["single", "double"],
    damanType: ["gol", "chakor"],
    kuffType: ["gol", "chakor"],
  };

  // Fetch all measurements to exclude customers who already have measurements
  const { data: allMeasurements = [] } = useQuery({
    queryKey: ["measurements"],
    queryFn: async () => {
      const response = await api.get("/measurement");
      return response.data.data || response.data;
    },
    staleTime: 300000, // 5 minutes
  });

  // Fetch all customers for the dropdown
  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const response = await api.get("/customer");
      return response.data.data || response.data;
    },
    staleTime: 300000, // 5 minutes
  });

  // Filter out customers who already have measurements (if not editing)
  const availableCustomers = isEditing
    ? customers
    : customers.filter(
        (customer) =>
          !allMeasurements.some(
            (measurement) =>
              measurement.customer?._id === customer._id ||
              measurement.customer === customer._id,
          ),
      );

  // Filter customers based on search term
  const filteredCustomers = availableCustomers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm),
  );

  // Fetch measurement data if editing
  const { data: measurementData, isLoading } = useQuery({
    queryKey: ["measurement", id],
    queryFn: async () => {
      const response = await api.get(`/measurement/${id}`);
      return response.data.data || response.data;
    },
    enabled: isEditing,
  });

  const inputClass = (field) =>
    `block w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ${
      errors[field] ? "border-red-500" : "border-gray-300"
    }`;

  useEffect(() => {
    if (measurementData) {
      setFormData({
        customer:
          measurementData.customer?._id || measurementData.customer || "",
        customerName: measurementData.customerName || "",
        phone: measurementData.phone || "",
        kameezLambai: measurementData.kameezLambai || "",
        aasteen: measurementData.aasteen || "",
        teera: measurementData.teera || "",
        chorai: measurementData.chorai || "",
        kalarType: measurementData.kalarType || "",
        shalwarType: measurementData.shalwarType || "",
        shalwarLambai: measurementData.shalwarLambai || "",
        paancha: measurementData.paancha || "",
        shalwarPocket: measurementData.shalwarPocket || "",
        shalwarGhair: measurementData.shalwarGhair || "",
        silaiType: measurementData.silaiType || "",
        damanType: measurementData.damanType || "",
        kuffType: measurementData.kuffType || "",
        extraDetails: measurementData.extraDetails || "",
      });

      // Find the selected customer for display
      const customer = customers.find(
        (c) =>
          c._id === (measurementData.customer?._id || measurementData.customer),
      );
      setSelectedCustomer(customer);
    }
  }, [measurementData, customers]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Mutation for creating/updating measurement
  const mutation = useMutation({
    mutationFn: isEditing
      ? (data) => api.put(`/measurement/${id}`, data)
      : (data) => api.post("/measurement", data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["measurements"] });
      if (isEditing) {
        queryClient.invalidateQueries({ queryKey: ["measurement", id] });
      }
      showSuccess(
        data?.data?.message ||
          `Measurement ${isEditing ? "updated" : "created"} successfully!`,
      );
      navigate("/measurement");
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        `Failed to ${isEditing ? "update" : "create"} measurement`;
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
    if (value && errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Real-time validation for numeric fields
    if (
      [
        "kameezLambai",
        "aasteen",
        "teera",
        "chorai",
        "shalwarLambai",
        "paancha",
      ].includes(name)
    ) {
      let newError = "";

      if (value !== "") {
        const numValue = parseFloat(value);

        if (isNaN(numValue)) {
          newError = `Please enter a valid number for ${name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}`;
        } else if (numValue < 0) {
          newError = `${name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())} cannot be negative`;
        }
      } else {
        // Check if field is required
        if (["kameezLambai", "aasteen", "teera", "chorai"].includes(name)) {
          newError = `${name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())} is required`;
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
      customerName: customer.name,
      phone: customer.phone,
    }));

    setSelectedCustomer(customer);
    setIsOpen(false);
    setSearchTerm("");

    if (errors.customer) {
      setErrors((prev) => ({
        ...prev,
        customer: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.customer) {
      newErrors.customer = "Customer is required";
    }

    // Validate required numeric fields (based on backend model)
    if (!formData.kameezLambai && formData.kameezLambai !== 0) {
      newErrors.kameezLambai = "Kameez Lambai is required";
    } else if (formData.kameezLambai !== "") {
      const numValue = parseFloat(formData.kameezLambai);
      if (isNaN(numValue)) {
        newErrors.kameezLambai =
          "Please enter a valid number for Kameez Lambai";
      } else if (numValue < 0) {
        newErrors.kameezLambai = "Kameez Lambai cannot be negative";
      }
    }

    if (!formData.aasteen && formData.aasteen !== 0) {
      newErrors.aasteen = "Aasteen is required";
    } else if (formData.aasteen !== "") {
      const numValue = parseFloat(formData.aasteen);
      if (isNaN(numValue)) {
        newErrors.aasteen = "Please enter a valid number for Aasteen";
      } else if (numValue < 0) {
        newErrors.aasteen = "Aasteen cannot be negative";
      }
    }

    if (!formData.teera && formData.teera !== 0) {
      newErrors.teera = "Teera is required";
    } else if (formData.teera !== "") {
      const numValue = parseFloat(formData.teera);
      if (isNaN(numValue)) {
        newErrors.teera = "Please enter a valid number for Teera";
      } else if (numValue < 0) {
        newErrors.teera = "Teera cannot be negative";
      }
    }

    if (!formData.chorai && formData.chorai !== 0) {
      newErrors.chorai = "Chorai is required";
    } else if (formData.chorai !== "") {
      const numValue = parseFloat(formData.chorai);
      if (isNaN(numValue)) {
        newErrors.chorai = "Please enter a valid number for Chorai";
      } else if (numValue < 0) {
        newErrors.chorai = "Chorai cannot be negative";
      }
    }

    // Optional fields that have validation if provided
    // Shalwar Lambai
    if (!formData.shalwarLambai && formData.shalwarLambai !== 0) {
      newErrors.shalwarLambai = "Shalwar Lambai is required";
    } else if (formData.shalwarLambai !== "") {
      const numValue = parseFloat(formData.shalwarLambai);

      if (isNaN(numValue)) {
        newErrors.shalwarLambai =
          "Please enter a valid number for Shalwar Lambai";
      } else if (numValue < 0) {
        newErrors.shalwarLambai = "Shalwar Lambai cannot be negative";
      }
    }

    // Paancha
    if (!formData.paancha && formData.paancha !== 0) {
      newErrors.paancha = "Paancha is required";
    } else if (formData.paancha !== "") {
      const numValue = parseFloat(formData.paancha);

      if (isNaN(numValue)) {
        newErrors.paancha = "Please enter a valid number for Paancha";
      } else if (numValue < 0) {
        newErrors.paancha = "Paancha cannot be negative";
      }
    }
    if (!formData.kalarType) {
      newErrors.kalarType = "Kalar Type is required";
    }

    if (!formData.shalwarType) {
      newErrors.shalwarType = "Shalwar Type is required";
    }

    if (!formData.shalwarPocket) {
      newErrors.shalwarPocket = "Shalwar Pocket is required";
    }

    if (!formData.shalwarGhair) {
      newErrors.shalwarGhair = "Shalwar Ghair is required";
    }

    if (!formData.silaiType) {
      newErrors.silaiType = "Silai Type is required";
    }

    if (!formData.damanType) {
      newErrors.damanType = "Daman Type is required";
    }

    if (!formData.kuffType) {
      newErrors.kuffType = "Kuff Type is required";
    }
    if (formData.extraDetails && formData.extraDetails.length > 500) {
      newErrors.extraDetails = "Extra details cannot exceed 500 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Show an error toast to inform the user about missing fields
      showError("Please fill in all required fields before submitting.");
      return;
    }

    try {
      await mutation.mutateAsync(formData);
    } catch (error) {
      console.error("Error saving measurement:", error);
    }
  };

  if (isEditing && isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading measurement details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/measurement")}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-4 transition"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </button>

        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
          {isEditing ? "Edit Measurement" : "New Measurement"}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          {isEditing
            ? "Update measurement details."
            : "Add new measurement for customer."}
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Customer */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">Customer</h2>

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

            {errors.customer && (
              <p className="mt-1 text-xs text-red-500">{errors.customer}</p>
            )}
          </div>

          {/* Kameez */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">
              Kameez Measurements
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["kameezLambai", "aasteen", "teera", "chorai"].map((field) => (
                <div key={field}>
                  <label className="block text-xs text-gray-500 mb-1 uppercase">
                    {field}
                  </label>
                  <input
                    type="number"
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                  />
                  {errors[field] && (
                    <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4">
              <label className="block text-xs text-gray-500 mb-1 uppercase">
                Kalar Type
              </label>
              <select
                name="kalarType"
                value={formData.kalarType}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
              >
                <option value="">Select</option>
                <option value="Sherwani">Sherwani</option>
                <option value="Kalar">Kalar</option>
              </select>

              {errors.kalarType && (
                <p className="text-xs text-red-500 mt-1">{errors.kalarType}</p>
              )}
            </div>
          </div>

          {/* Shalwar */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">Shalwar</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["shalwarLambai", "paancha"].map((field) => (
                <div key={field}>
                  <label className="block text-xs text-gray-500 mb-1 uppercase">
                    {field}
                  </label>
                  <input
                    type="number"
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                  />

                  {errors[field] && (
                    <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
                  )}
                </div>
              ))}

              <div>
                <label className="block text-xs text-gray-500 mb-1 uppercase">
                  Type
                </label>
                <select
                  name="shalwarType"
                  value={formData.shalwarType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                >
                  <option value="">Select</option>
                  <option value="pajama">Pajama</option>
                  <option value="shalwar">Shalwar</option>
                </select>

                {errors.shalwarType && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.shalwarType}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1 uppercase">
                  Pocket
                </label>
                <select
                  name="shalwarPocket"
                  value={formData.shalwarPocket}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                >
                  <option value="">Select</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>

                {errors.shalwarPocket && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.shalwarPocket}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1 uppercase">
                  Ghair
                </label>
                <select
                  name="shalwarGhair"
                  value={formData.shalwarGhair}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                >
                  <option value="">Select</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>

                {errors.shalwarGhair && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.shalwarGhair}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Stitching */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">
              Stitching
            </h2>

            <div className="grid grid-cols-3 gap-4 mb-1">
              {Object.keys(stitchingOptions).map((field) => (
                <div key={field}>
                  <label className="block text-xs text-gray-500 mb-1 uppercase">
                    {field}
                  </label>

                  <select
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 text-sm border rounded-lg ${
                      errors[field] ? "border-red-400" : "border-gray-200"
                    }`}
                  >
                    <option value="">Select</option>

                    {stitchingOptions[field].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                  {errors[field] && (
                    <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Extra Details */}
          <div className="mt-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6 uppercase tracking-wide">
              Additional Notes
            </h2>

            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase">
                Extra Details
              </label>

              <div className="relative">
                <textarea
                  id="extraDetails"
                  name="extraDetails"
                  value={formData.extraDetails}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Add any special stitching instructions, design notes, or preferences..."
                  className={`w-full px-4 py-3 text-sm border rounded-lg bg-white focus:outline-none focus:ring-1 transition resize-none ${
                    errors.extraDetails
                      ? "border-red-400 focus:ring-red-300"
                      : "border-gray-200 focus:ring-gray-300"
                  }`}
                />
              </div>

              {/* Character Count */}
              <div className="flex justify-between items-center mt-1">
                {errors.extraDetails ? (
                  <p className="text-xs text-red-500">{errors.extraDetails}</p>
                ) : (
                  <span></span>
                )}

                <p className="text-xs text-gray-400">
                  {formData.extraDetails.length}/500
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-6">
            <button
              type="button"
              onClick={() => navigate("/measurement")}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-5 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition flex items-center disabled:opacity-50"
            >
              {mutation.isPending ? (
                <>
                  <div className="animate-spin h-4 w-4 border-b-2 border-white mr-2 rounded-full"></div>
                  Saving...
                </>
              ) : (
                <>{isEditing ? "Update" : "Save"}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MeasurementForm;
