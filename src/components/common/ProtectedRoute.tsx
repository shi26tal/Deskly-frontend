
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { AuthUser } from "../../services/authService";

interface ProtectedRouteProps {
  allowedRoles?: AuthUser["role"][];
}

const dashboardRoutes: Record<AuthUser["role"], string> = {
  customer: "/customer/dashboard",
  agent: "/agent/dashboard",
  admin: "/admin/dashboard",
};

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until the refresh request finishes.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-text-secondary">Checking your session...</p>
      </div>
    );
  }

  // Redirect unauthenticated users to login.
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Redirect users who don't have permission.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={dashboardRoutes[user.role]}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
