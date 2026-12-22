import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      setLogoutError("");

      await logout();

      navigate("/login", { replace: true });
    } catch {
      setLogoutError("Logout failed. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const dashboardPath = `/${user?.role}/dashboard`;

  return (
    <aside className="flex w-60 shrink-0 flex-col justify-between bg-primary text-white">
      <div className="p-5">
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary">
            <span className="text-lg font-bold text-accent">D</span>
          </div>

          <span className="text-xl font-bold">Deskly</span>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          <NavLink
            to={dashboardPath}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-secondary text-white"
                  : "text-gray-300 hover:bg-secondary hover:text-white"
              }`
            }
          >
            <span>▦</span>
            Overview
          </NavLink>
        </nav>
      </div>

      {/* User information and logout */}
      <div className="border-t border-secondary p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-accent">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name}
            </p>

            <p className="text-xs capitalize text-gray-400">
              {user?.role}
            </p>
          </div>
        </div>

        {logoutError && (
          <p className="mb-2 text-xs text-red-300">
            {logoutError}
          </p>
        )}

        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-300 transition-colors hover:bg-secondary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>↪</span>
          {isLoggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;