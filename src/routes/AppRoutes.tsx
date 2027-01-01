import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPage from "../pages/auth/ForgotPage";

import ProtectedRoute from "../components/common/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import MyTicketsPage from "../pages/customer/MyTicketsPage";
import TicketDetailsPage from "../pages/customer/TicketDetailsPage";
import CreateTicketPage from "../pages/customer/CreateTicketPage";
import AgentDashboard from "../pages/agent/AgentDashboard";
import NotificationsPage from "../pages/customer/NotificationsPage";
import AgentTicketsPage from "../pages/agent/AgentTicketsPage";
import AgentTicketDetailsPage from "../pages/agent/AgentTicketDetailsPage";
import AgentNotificationsPage from "../pages/agent/AgentNotificationsPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminTicketsPage from "../pages/admin/AdminTicketsPage";
import AdminTicketDetailsPage from "../pages/admin/AdminTicketDetailsPage";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPage />} />

      {/* Protected dashboard routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
            <Route path="/customer/dashboard" element={<CustomerDashboard />} />
            <Route path="/customer/tickets" element={<MyTicketsPage />} />
            <Route
              path="/customer/tickets/:ticketId"
              element={<TicketDetailsPage />}
            />
            <Route
              path="/customer/tickets/create"
              element={<CreateTicketPage />}
            />
            <Route
              path="/customer/notifications"
              element={<NotificationsPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["agent"]} />}>
            <Route path="/agent/dashboard" element={<AgentDashboard />} />
            <Route path="/agent/tickets" element={<AgentTicketsPage />} />
            <Route
              path="/agent/tickets/:ticketId"
              element={<AgentTicketDetailsPage />}
            />
            <Route
              path="/agent/notifications"
              element={<AgentNotificationsPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/tickets" element={<AdminTicketsPage />} />
            <Route path="/admin/tickets/:ticketId" element={<AdminTicketDetailsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
