import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Bell,
  UserRound,
  LogOut,
  
  Users,
  Headset,
  Shapes,
  ArrowLeftRight,
} from "lucide-react";

import Logo from "../../assets/light.svg";
import { useAuth } from "../../hooks/useAuth";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    const shouldLogout = window.confirm(
      "Are you sure you want to log out of Deskly?",
    );

    if (!shouldLogout) return;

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

  const customerNavigation = [
    {
      label: "Overview",
      path: "/customer/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "My Tickets",
      path: "/customer/tickets",
      icon: Ticket,
      end: true,
    },
    {
      label: "Create Ticket",
      path: "/customer/tickets/create",
      icon: PlusCircle,
    },
    {
      label: "Notifications",
      path: "/customer/notifications",
      icon: Bell,
    },
    {
      label: "My Profile",
      path: "/customer/profile",
      icon: UserRound,
    },
  ];

  const agentNavigation = [
    {
      label: "Dashboard",
      path: "/agent/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "My Assigned Tickets",
      path: "/agent/tickets",
      icon: Ticket,
      end: true,
    },
    {
      label: "Notifications",
      path: "/agent/notifications",
      icon: Bell,
    },
    {
      label: "Profile",
      path: "/agent/profile",
      icon: UserRound,
    },
  ];

  const adminNavigation = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
     {
      label: "All Tickets",
      path: "/admin/tickets",
      icon: Ticket,
      end: true,
    },
     {
      label: "Customers",
      path: "/admin/customers",
      icon: Users,
      end: true,
    },
     {
      label: "Agents",
      path: "/admin/agents",
      icon: Headset,
      end: true,
    },
      {
      label: "Categories",
      path: "/admin/categories",
      icon: Shapes,
      end: true,
    },
    {
      label: "Assignments",
      path: "/admin/assignments",
      icon: ArrowLeftRight,
      end: true,
    },
  ];

  const navigation =
    user?.role === "customer"
      ? customerNavigation
      : user?.role === "agent"
        ? agentNavigation
        : user?.role === "admin"
          ? adminNavigation
          : [];

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col justify-between bg-primary text-white">
      <div className="p-5">
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <img src={Logo} alt="Deskly logo" />
          <span className="text-xl font-bold">Deskly</span>
        </div>

        {/* Role-based navigation */}
        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-secondary text-white"
                      : "text-gray-300 hover:bg-secondary hover:text-white"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User information and logout */}
      <div className="border-t border-secondary p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-accent">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.name}</p>

            <p className="text-xs capitalize text-gray-400">{user?.role}</p>
          </div>
        </div>

        {logoutError && (
          <p className="mb-2 text-xs text-red-300">{logoutError}</p>
        )}

        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-300 transition-colors hover:bg-secondary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut size={18} />
          {isLoggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
