
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import BookingForm from "./pages/customer/BookingForm";
import MyBookings from "./pages/customer/MyBookings";
import ProviderApplication from "./pages/provider/ProviderApplication";
import ProviderDashboard from "./pages/provider/ProviderDashboard";

function DashboardRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-10 text-center">Loading Sahulat...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "Admin":
      return <Navigate to="/admin" replace />;

    case "Provider":
      return <Navigate to="/provider" replace />;

    default:
      return <Navigate to="/customer" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter basename="/sahulat-femhack-2026">
      <AuthProvider>
        <Routes>
          <Route path="/" element={<DashboardRedirect />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Routes */}
          <Route element={<ProtectedRoute allowedRoles={["Customer"]} />}>
            <Route path="/customer" element={<CustomerDashboard />} />
            <Route path="/customer/book/:serviceId" element={<BookingForm />} />
            <Route path="/customer/bookings" element={<MyBookings />} />
            <Route
  path="/customer/provider-application"
  element={<ProviderApplication />}
/>
          </Route>

          {/* Provider Routes */}
          <Route element={<ProtectedRoute allowedRoles={["Provider"]} />}>
            <Route path="/provider" element={<ProviderDashboard />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
            <Route
              path="/admin"
              element={<div className="p-10">Admin Dashboard coming next</div>}
            />
          </Route>

          <Route path="/dashboard" element={<DashboardRedirect />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
