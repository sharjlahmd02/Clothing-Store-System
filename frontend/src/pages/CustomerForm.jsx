import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Save,
  User,
  Phone,
  MapPin,
  CheckCircle,
  X,
} from "lucide-react";
import { useEffect } from "react";
import api from "../services/api";
import { showSuccess, showError } from "../utils/toast";

const CustomerForm = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [errors, setErrors] = useState({});

  // Fetch customer data if editing
  const { data: customerData, isLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      const response = await api.get(`/customer/${id}`);
      return response.data.data || response.data;
    },
    enabled: isEditing,
  });

  useEffect(() => {
    if (customerData) {
      setFormData({
        name: customerData.name || "",
        phone: customerData.phone || "",
        address: customerData.address || "",
      });
    }
  }, [customerData]);

  // Mutation for creating/updating customer
  const mutation = useMutation({
    mutationFn: isEditing
      ? (data) => api.put(`/customer/${id}`, data)
      : (data) => api.post("/customer", data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      if (isEditing) {
        queryClient.invalidateQueries({ queryKey: ["customer", id] });
      }
      showSuccess(
        data?.data?.message ||
          `Customer ${isEditing ? "updated" : "created"} successfully!`,
      );
      navigate("/customer");
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        `Failed to ${isEditing ? "update" : "create"} customer`;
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
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "Name cannot exceed 100 characters";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^[0-9]{10,15}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number (10-15 digits)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await mutation.mutateAsync(formData);
    } catch (error) {
      console.error("Error saving customer:", error);
    }
  };

  if (isEditing && isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading customer details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/customer")}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-4 transition"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </button>

        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
          {isEditing ? "Edit Customer" : "New Customer"}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          {isEditing
            ? "Update customer information."
            : "Add a new customer to your records."}
        </p>
      </div>

      {/* Customer Form Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Information Section */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-6">
              Customer Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name Field */}
              <div className="md:col-span-2">
                <label
                  htmlFor="name"
                  className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-10 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300 transition ${
                      errors.name ? "border-gray-400" : "border-gray-200"
                    }`}
                    placeholder="Enter customer's full name"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Phone Field */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide"
                >
                  Phone Number *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full px-10 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300 transition ${
                      errors.phone ? "border-gray-400" : "border-gray-200"
                    }`}
                    placeholder="Enter phone number"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
                )}
              </div>

              {/* Address Field */}
              <div>
                <label
                  htmlFor="address"
                  className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide"
                >
                  Address
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                  </div>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter customer's address"
                    className="w-full px-10 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300 transition"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-6">
            <button
              type="button"
              onClick={() => navigate("/customer")}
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

export default CustomerForm;
