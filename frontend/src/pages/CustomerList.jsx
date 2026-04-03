import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Phone,
  MapPin,
  User,
  Users,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  User2,
} from "lucide-react";
import api from "../services/api";

const CustomerList = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [formError, setFormError] = useState("");

  const {
    data: customers = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const response = await api.get("/customer");
      return response.data.data || response.data;
    },
    retry: 1,
    staleTime: 60000,
  });

  // ADD
  const addCustomerMutation = useMutation({
    mutationFn: (data) => api.post("/customer", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      closeModal();
    },
  });

  // UPDATE
  const updateCustomerMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/customer/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (customerId) => api.delete(`/customer/${customerId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setShowDeleteModal(false);
      setCustomerToDelete(null);
    },
  });

  const handleDelete = async () => {
    if (!customerToDelete) return;
    await deleteMutation.mutateAsync(customerToDelete._id);
  };

  // Filter customers based on search term
  const filteredCustomers = useMemo(() => {
    if (!customers) return [];

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm),
    );
  }, [customers, searchTerm]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading customers...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 p-6 rounded-xl">
        <div className="flex items-center">
          <AlertCircle className="h-6 w-6 text-red-500 mr-3" />
          <div>
            <h3 className="text-red-800 font-medium">
              Error Loading Customers
            </h3>
            <p className="text-red-600 text-sm mt-1">
              {error.message ||
                "An error occurred while loading customers. Please try again."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingCustomer(null);
    setCustomerForm({ name: "", phone: "", address: "" });
    setShowCustomerModal(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setCustomerForm({
      name: customer.name,
      phone: customer.phone,
      address: customer.address || "",
    });
    setShowCustomerModal(true);
  };

  const closeModal = () => {
    setShowCustomerModal(false);
    setEditingCustomer(null);
    setCustomerForm({ name: "", phone: "", address: "" });
    setFormError("");
  };

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();

    if (!customerForm.name || !customerForm.phone) {
      setFormError("Name and Phone are required");
      return;
    }

    try {
      if (editingCustomer) {
        await updateCustomerMutation.mutateAsync({
          id: editingCustomer._id,
          data: customerForm,
        });
      } else {
        await addCustomerMutation.mutateAsync(customerForm);
      }
    } catch (err) {
      setFormError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Customers
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and organize your customer records efficiently.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Customers</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {customers.length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <Users className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase">Active</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {customers.length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <CheckCircle className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="relative">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Contact</th>
                <th className="px-6 py-3 text-left">Location</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="hover:bg-gray-50 transition"
                  >
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                          {customer.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-gray-900 font-medium text-sm">
                            {customer.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {customer._id.substring(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4 text-gray-600">
                      {customer.phone}
                    </td>

                    {/* Location */}
                    <td className="px-6 py-4 text-gray-500">
                      {customer.address || "—"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(customer)}
                          className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                        >
                          <Edit className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() =>
                            navigate(`/customer/${customer._id}/profile`)
                          }
                          className="p-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
                        >
                          <User2 className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() => {
                            setCustomerToDelete(customer);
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
                  <td colSpan="4" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <User className="h-10 w-10 text-gray-300 mb-3" />
                      <p className="text-sm text-gray-500">
                        {searchTerm ? "No customers found" : "No customers yet"}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}

      {showCustomerModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingCustomer ? "Edit Customer" : "Add Customer"}
            </h3>

            {formError && (
              <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                {formError}
              </div>
            )}

            <form onSubmit={handleCustomerSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={customerForm.name}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter customer name"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="text"
                  value={customerForm.phone}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter phone number"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  value={customerForm.address}
                  onChange={(e) =>
                    setCustomerForm({
                      ...customerForm,
                      address: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter address"
                  rows="2"
                />
              </div>

              {/* Actions */}
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    addCustomerMutation.isPending ||
                    updateCustomerMutation.isPending
                  }
                  className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
                >
                  {addCustomerMutation.isPending ||
                  updateCustomerMutation.isPending ? (
                    <>
                      <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                      {editingCustomer ? "Updating..." : "Creating..."}
                    </>
                  ) : editingCustomer ? (
                    "Update"
                  ) : (
                    "Create"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && customerToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            {/* Icon */}
            <div className="flex items-center justify-center mb-4">
              <div className="h-12 w-12 flex items-center justify-center rounded-full bg-gray-100">
                <Trash2 className="h-5 w-5 text-gray-600" />
              </div>
            </div>

            {/* Content */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Customer
              </h3>

              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                This will permanently remove{" "}
                <span className="font-medium text-gray-900">
                  {customerToDelete.name}
                </span>{" "}
                from your records. This action cannot be undone.
              </p>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setCustomerToDelete(null);
                }}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition disabled:opacity-50 flex items-center"
              >
                {deleteMutation.isPending ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-b-2 border-white mr-2 rounded-full"></div>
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

export default CustomerList;
