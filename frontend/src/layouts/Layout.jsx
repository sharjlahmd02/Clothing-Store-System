import React, { useState, useEffect } from "react";
import { Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Ruler,
  ShoppingCart,
  CreditCard,
  Users,
  LogOut,
  Menu,
} from "lucide-react";
import logo from "../assets/images/ms_logo.png";

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const savedState = localStorage.getItem("sidebarOpen");
    return savedState !== null ? JSON.parse(savedState) : true;
  });

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    localStorage.setItem("sidebarOpen", JSON.stringify(sidebarOpen));
  }, [sidebarOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const navItems = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/customer", icon: User, label: "Customer" },
    { path: "/measurement", icon: Ruler, label: "Measurement" },
    { path: "/order", icon: ShoppingCart, label: "Order" },
    { path: "/payment", icon: CreditCard, label: "Payment" },
    { path: "/labor", icon: Users, label: "Labor" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`bg-white shadow-md transition-all duration-300 ease-in-out ${sidebarOpen ? "w-64" : "w-20"} flex flex-col`}
      >
        {/* Top section with logo and toggle button */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div
            className={`${sidebarOpen ? "block" : "hidden"} font-prata text-xl font-bold text-gray-800 ml-1`}
          >
           <img
              src={logo}
              alt="Logo"
              className="h-10 w-auto object-contain"
            /> 
          </div>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 mt-6">
          <ul>
            {navItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <li key={index}>
                  <Link
                    to={item.path}
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
                  >
                    <IconComponent className="h-5 w-5" />
                    <span className={`ml-3 ${!sidebarOpen && "hidden"}`}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout button */}
        <div className="p-4 border-t border-gray-200 mt-auto">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100 transition rounded-lg"
          >
            <LogOut className="h-5 w-5" />
            <span className={`ml-3 ${!sidebarOpen && "hidden"}`}>Logout</span>
          </button>
        </div>
      </aside>

      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-lg p-6">
            {/* Title */}
            <h2 className="text-lg font-semibold text-gray-900">
              Confirm Logout
            </h2>

            {/* Description */}
            <p className="text-sm text-gray-500 mt-2">
              Are you sure you want to logout from your account?
            </p>

            {/* Actions */}
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm bg-black text-white rounded-lg hover:bg-gray-800 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
        <div className="container mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
