import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Dashboard from "./pages/Dashboard";
import CustomerList from "./pages/CustomerList";
import CustomerForm from "./pages/CustomerForm";
import Measurement from "./pages/Measurement";
import MeasurementForm from "./pages/MeasurementForm";
import Order from "./pages/Order";
import OrderForm from "./pages/OrderForm";
import Payment from "./pages/Payment";
import Labor from "./pages/Labor";
import Layout from "./layouts/Layout";
import OrderDetail from "./pages/OrderDetail";
import Receipt from "./pages/Receipt";
import CustomerProfile from "./pages/CustomerProfile";
import Login from "./pages/auth/Login";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoutes";

function App() {
  return (
    <Router>
      <Routes>

        {/*  PUBLIC ROUTE (Login only) */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/*  PROTECTED ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route path="customer" element={<CustomerList />} />
            <Route path="customer/:id/profile" element={<CustomerProfile />} />
            <Route path="customer/new" element={<CustomerForm />} />
            <Route path="customer/:id/edit" element={<CustomerForm isEditing={true} />} />

            <Route path="measurement" element={<Measurement />} />
            <Route path="measurement/new" element={<MeasurementForm />} />
            <Route path="measurement/:id/edit" element={<MeasurementForm isEditing={true} />} />

            <Route path="order" element={<Order />} />
            <Route path="order/new" element={<OrderForm />} />
            <Route path="order/:id" element={<OrderDetail />} />
            <Route path="order/:id/edit" element={<OrderForm isEditing={true} />} />

            <Route path="receipt/:orderId" element={<Receipt />} />

            <Route path="payment" element={<Payment />} />
            <Route path="labor" element={<Labor />} />
          </Route>
        </Route>

      </Routes>

      <ToastContainer />
    </Router>
  );
}

export default App;