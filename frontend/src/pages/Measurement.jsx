import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Ruler,
  User,
  Phone,
  AlertCircle,
  CheckCircle,
  File,
} from "lucide-react";
import api from "../services/api";

const MeasurementList = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [measurementToDelete, setMeasurementToDelete] = useState(null);

  const {
    data: measurements = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["measurements"],
    queryFn: async () => {
      const response = await api.get("/measurement");
      return response.data.data || response.data;
    },
    retry: 1,
    staleTime: 60000,
  });

  const deleteMutation = useMutation({
    mutationFn: (measurementId) => api.delete(`/measurement/${measurementId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["measurements"] });
      setShowDeleteModal(false);
      setMeasurementToDelete(null);
    },
  });

  const handleDelete = async () => {
    if (!measurementToDelete) return;
    await deleteMutation.mutateAsync(measurementToDelete._id);
  };

  // Filter measurements based on search term
  const filteredMeasurements = useMemo(() => {
    if (!measurements) return [];

    return measurements.filter(
      (measurement) =>
        measurement.customerName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        measurement.phone.includes(searchTerm),
    );
  }, [measurements, searchTerm]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading measurements...</p>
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
              Error Loading Measurements
            </h3>
            <p className="text-red-600 text-sm mt-1">
              {error.message ||
                "An error occurred while loading measurements. Please try again."}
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
            Measurements
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and track customer measurements.
          </p>
        </div>

        <button
          onClick={() => navigate("/measurement/new")}
          className="inline-flex items-center cursor-pointer px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Measurement
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {measurements.length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <Ruler className="h-5 w-5 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 uppercase">Active</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {measurements.length}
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
              <p className="text-xs text-gray-500 uppercase">Customers</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">
                {[...new Set(measurements.map((m) => m.customerName))].length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg">
              <User className="h-5 w-5 text-gray-700" />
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
            placeholder="Search measurements..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Measurements Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Contact</th>
                <th className="px-6 py-3 text-left">Date</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMeasurements.length > 0 ? (
                filteredMeasurements.map((measurement) => (
                  <tr
                    key={measurement._id}
                    className="hover:bg-gray-50 transition"
                  >
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                          {measurement.customerName?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {measurement.customerName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {measurement._id.substring(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {measurement.phone}
                    </td>

                    {/* Measurements */}
                    <td className="px-6 py-4 text-gray-500 text-sm font-medium">
                      {new Date(measurement.createdAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            navigate(`/measurement/${measurement._id}/edit`)
                          }
                          className="p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition"
                        >
                          <Edit className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() =>
                            navigate(`/measurement/${measurement._id}`)
                          }
                          className="p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition"
                        >
                          <File className="h-4 w-4 text-gray-600" />
                        </button>

                        <button
                          onClick={() => {
                            setMeasurementToDelete(measurement);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition"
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
                    <Ruler className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-sm text-gray-500">
                      {searchTerm ? "No results found" : "No measurements yet"}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && measurementToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                <Trash2 className="h-5 w-5 text-gray-600" />
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Measurement
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Remove record for{" "}
                <span className="text-gray-900 font-medium">
                  {measurementToDelete.customerName}
                </span>
                ?
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setMeasurementToDelete(null);
                }}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg cursor-pointer text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm bg-gray-900 text-white cursor-pointer rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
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

export default MeasurementList;
