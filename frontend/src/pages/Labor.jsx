import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Plus, User, Phone, Calendar, DollarSign, CheckCircle, XCircle, Filter } from "lucide-react";
import api from "../services/api";

const Labor = () => {
  const [activeTab, setActiveTab] = useState("labors"); // 'labors' or 'attendance'
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddLaborModal, setShowAddLaborModal] = useState(false);
  const [showAddAttendanceModal, setShowAddAttendanceModal] = useState(false);
  const [newLabor, setNewLabor] = useState({
    name: "",
    phone: "",
    role: "tailor"
  });
  const [newAttendance, setNewAttendance] = useState({
    labor: "",
    suitesCompleted: "",
    amount: "",
    amountReceived: "",
    notes: ""
  });

  const queryClient = useQueryClient();

  // Fetch all labors
  const { data: labors = [], isLoading: laborsLoading } = useQuery({
    queryKey: ["labors", searchTerm],
    queryFn: async () => {
      const response = await api.get(`/labor${searchTerm ? `?search=${searchTerm}` : ''}`);
      return response.data.data || response.data;
    },
  });

  // Fetch all attendances
  const { data: attendances = [], isLoading: attendancesLoading } = useQuery({
    queryKey: ["attendances", searchTerm],
    queryFn: async () => {
      const response = await api.get(`/attendance${searchTerm ? `?search=${searchTerm}` : ''}`);
      return response.data.data || response.data;
    },
  });

  // Mutation to add a new labor
  const addLaborMutation = useMutation({
    mutationFn: (laborData) => api.post("/labor", laborData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["labors"] });
      setShowAddLaborModal(false);
      setNewLabor({
        name: "",
        phone: "",
        role: "tailor"
      });
    },
  });

  // Mutation to add a new attendance
  const addAttendanceMutation = useMutation({
    mutationFn: (attendanceData) => api.post("/attendance", attendanceData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
      queryClient.invalidateQueries({ queryKey: ["labors"] });
      setShowAddAttendanceModal(false);
      setNewAttendance({
        labor: "",
        suitesCompleted: "",
        amount: "",
        amountReceived: "",
        notes: ""
      });
    },
  });

  // Mutation to delete a labor
  const deleteLaborMutation = useMutation({
    mutationFn: (laborId) => api.delete(`/labor/${laborId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["labors"] });
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
    },
  });

  // Mutation to delete an attendance
  const deleteAttendanceMutation = useMutation({
    mutationFn: (attendanceId) => api.delete(`/attendance/${attendanceId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendances"] });
      queryClient.invalidateQueries({ queryKey: ["labors"] });
    },
  });

  // State for delete confirmation modals
  const [laborToDelete, setLaborToDelete] = useState(null);
  const [attendanceToDelete, setAttendanceToDelete] = useState(null);
  const [showDeleteLaborModal, setShowDeleteLaborModal] = useState(false);
  const [showDeleteAttendanceModal, setShowDeleteAttendanceModal] = useState(false);

  // Handle adding a new labor
  const handleAddLabor = async (e) => {
    e.preventDefault();
    if (!newLabor.name || !newLabor.phone || !newLabor.role) return;

    await addLaborMutation.mutateAsync({
      name: newLabor.name,
      phone: newLabor.phone,
      role: newLabor.role
    });
  };

  // Handle adding a new attendance
  const handleAddAttendance = async (e) => {
    e.preventDefault();
    if (!newAttendance.labor || !newAttendance.suitesCompleted || !newAttendance.amount) return;

    await addAttendanceMutation.mutateAsync({
      labor: newAttendance.labor,
      suitesCompleted: parseInt(newAttendance.suitesCompleted),
      amount: parseFloat(newAttendance.amount),
      amountReceived: parseFloat(newAttendance.amountReceived) || 0,
      notes: newAttendance.notes
    });
  };

  // Handle delete labor
  const handleDeleteLabor = async () => {
    if (!laborToDelete) return;

    await deleteLaborMutation.mutateAsync(laborToDelete._id);
    setShowDeleteLaborModal(false);
    setLaborToDelete(null);
  };

  // Handle delete attendance
  const handleDeleteAttendance = async () => {
    if (!attendanceToDelete) return;

    await deleteAttendanceMutation.mutateAsync(attendanceToDelete._id);
    setShowDeleteAttendanceModal(false);
    setAttendanceToDelete(null);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Get labor name by ID
  const getLaborName = (laborId) => {
    const labor = labors.find(l => l._id === laborId);
    return labor ? labor.name : "Unknown Labor";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Labor Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage labors and track their attendance
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("labors")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition ${
              activeTab === "labors"
                ? "text-gray-900 border-b-2 border-gray-900 bg-gray-50"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Labors
          </button>

          <button
            onClick={() => setActiveTab("attendance")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition ${
              activeTab === "attendance"
                ? "text-gray-900 border-b-2 border-gray-900 bg-gray-50"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Attendance
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Labors Tab */}
          {activeTab === "labors" && (
            <div>
              {/* Labors Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Manage Labors</h2>

                <button
                  onClick={() => setShowAddLaborModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Labor
                </button>
              </div>

              {/* Labors Search */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search labors by name or phone..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Labors Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3 text-left">Name</th>
                        <th className="px-6 py-3 text-left">Phone</th>
                        <th className="px-6 py-3 text-left">Role</th>
                        <th className="px-6 py-3 text-left">Join Date</th>
                        <th className="px-6 py-3 text-left">Stats</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {labors.length > 0 ? (
                        labors.map((labor, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                                  {labor.name?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-gray-900">
                                    {labor.name}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {labor.phone}
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                                {labor.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {new Date(labor.joinDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="space-y-1">
                                <p>Orders: {labor.totalOrdersCompleted}</p>
                                <p>Total: Rs {formatCurrency(labor.totalSalary)}</p>
                                <p>Remaining: Rs {formatCurrency(labor.remainingSalary)}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => {
                                  setLaborToDelete(labor);
                                  setShowDeleteLaborModal(true);
                                }}
                                className="p-2 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition"
                                title="Delete labor"
                              >
                                <svg className="h-4 w-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="px-6 py-16 text-center">
                            <User className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                            <p className="text-sm text-gray-500">
                              {searchTerm ? "No labors found" : "No labors yet"}
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Attendance Tab */}
          {activeTab === "attendance" && (
            <div>
              {/* Attendance Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Attendance Records</h2>

                <button
                  onClick={() => setShowAddAttendanceModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Attendance
                </button>
              </div>

              {/* Attendance Search */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search attendance by labor name or phone..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Attendance Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3 text-left">Labor</th>
                        <th className="px-6 py-3 text-left">Date</th>
                        <th className="px-6 py-3 text-left">Suites</th>
                        <th className="px-6 py-3 text-left">Amount</th>
                        <th className="px-6 py-3 text-left">Received</th>
                        <th className="px-6 py-3 text-left">Remaining</th>
                        <th className="px-6 py-3 text-left">Notes</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {attendances.length > 0 ? (
                        attendances.map((attendance, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition">
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              {attendance.laborName || getLaborName(attendance.labor)}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {new Date(attendance.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {attendance.suitesCompleted}
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              Rs {formatCurrency(attendance.amount)}
                            </td>
                            <td className="px-6 py-4 text-sm text-green-600">
                              Rs {formatCurrency(attendance.amountReceived || 0)}
                            </td>
                            <td className="px-6 py-4 text-sm text-red-600">
                              Rs {formatCurrency(attendance.remainingAmount || 0)}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {attendance.notes || "-"}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => {
                                  setAttendanceToDelete(attendance);
                                  setShowDeleteAttendanceModal(true);
                                }}
                                className="p-2 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition"
                                title="Delete attendance"
                              >
                                <svg className="h-4 w-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="8" className="px-6 py-16 text-center">
                            <Calendar className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                            <p className="text-sm text-gray-500">
                              {searchTerm ? "No attendance records found" : "No attendance records yet"}
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Labor Modal */}
      {showAddLaborModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Add New Labor
            </h3>

            <form onSubmit={handleAddLabor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={newLabor.name}
                  onChange={(e) => setNewLabor({...newLabor, name: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter labor name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={newLabor.phone}
                  onChange={(e) => setNewLabor({...newLabor, phone: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role *
                </label>
                <select
                  value={newLabor.role}
                  onChange={(e) => setNewLabor({...newLabor, role: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  required
                >
                  <option value="tailor">Tailor</option>
                  <option value="cutter">Cutter</option>
                </select>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddLaborModal(false);
                    setNewLabor({
                      name: "",
                      phone: "",
                      role: "tailor"
                    });
                  }}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={addLaborMutation.isPending}
                  className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
                >
                  {addLaborMutation.isPending ? (
                    <>
                      <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                      Adding...
                    </>
                  ) : (
                    "Add Labor"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Attendance Modal */}
      {showAddAttendanceModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Add New Attendance
            </h3>

            <form onSubmit={handleAddAttendance} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Labor *
                </label>
                <select
                  value={newAttendance.labor}
                  onChange={(e) => setNewAttendance({...newAttendance, labor: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  required
                >
                  <option value="">Select a labor</option>
                  {labors.map(labor => (
                    <option key={labor._id} value={labor._id}>
                      {labor.name} ({labor.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Suites Completed *
                </label>
                <input
                  type="number"
                  min="0"
                  value={newAttendance.suitesCompleted}
                  onChange={(e) => setNewAttendance({...newAttendance, suitesCompleted: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter number of suites completed"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newAttendance.amount}
                  onChange={(e) => setNewAttendance({...newAttendance, amount: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount Received
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newAttendance.amountReceived}
                  onChange={(e) => setNewAttendance({...newAttendance, amountReceived: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Enter amount received"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={newAttendance.notes}
                  onChange={(e) => setNewAttendance({...newAttendance, notes: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-300"
                  placeholder="Additional notes"
                  rows="2"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddAttendanceModal(false);
                    setNewAttendance({
                      labor: "",
                      suitesCompleted: "",
                      amount: "",
                      amountReceived: "",
                      notes: ""
                    });
                  }}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={addAttendanceMutation.isPending}
                  className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center disabled:opacity-50"
                >
                  {addAttendanceMutation.isPending ? (
                    <>
                      <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                      Adding...
                    </>
                  ) : (
                    "Add Attendance"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Labor Confirmation Modal */}
      {showDeleteLaborModal && laborToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Labor
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Are you sure you want to delete <br />
                <span className="text-gray-900 font-medium">
                  {laborToDelete.name}
                </span>?<br />
                This will also delete all related attendance records.
              </p>

              <p className="text-xs text-red-600 mt-3">
                This action cannot be undone.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteLaborModal(false);
                  setLaborToDelete(null);
                }}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteLabor}
                disabled={deleteLaborMutation.isPending}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center disabled:opacity-50"
              >
                {deleteLaborMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  "Delete Labor"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Attendance Confirmation Modal */}
      {showDeleteAttendanceModal && attendanceToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-gray-200 shadow-xl p-6">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Attendance
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Are you sure you want to delete this attendance record of <br />
                <span className="text-gray-900 font-medium">
                  Rs {formatCurrency(attendanceToDelete.amount)}
                </span> for <span className="text-gray-900 font-medium">
                  {attendanceToDelete.laborName || getLaborName(attendanceToDelete.labor)}
                </span>?
              </p>

              <p className="text-xs text-red-600 mt-3">
                This will also update the labor's salary calculations.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteAttendanceModal(false);
                  setAttendanceToDelete(null);
                }}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteAttendance}
                disabled={deleteAttendanceMutation.isPending}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center disabled:opacity-50"
              >
                {deleteAttendanceMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  "Delete Attendance"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Labor;