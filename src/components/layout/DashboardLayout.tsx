import { ArrowLeft } from "lucide-react";
import { Link, Outlet, useLocation, useMatch } from "react-router-dom";

import Sidebar from "../dashboard/Sidebar";
import Topbar from "../dashboard/Topbar";

const DashboardLayout = () => {
  const location = useLocation();

  const ticketDetailsMatch = useMatch("/customer/tickets/:ticketId");

  const ticketId = ticketDetailsMatch?.params.ticketId;

  const isTicketDetails = ticketDetailsMatch !== null && ticketId !== "create";

  const pageTitles: Record<string, string> = {
    "/customer/dashboard": "Overview",
    "/customer/tickets": "My Tickets",
    "/customer/tickets/create": "Create Ticket",
    "/customer/notifications": "Notification",
    "/agent/dashboard": "Agent Dashboard",
    "/agent/tickets": "Assigned Tickets",
    "/agent/notifications": "Notification",
    "/admin/dashboard": "Admin Dashboard",
    "/admin/tickets": "All Tickets",
  };

  const title = pageTitles[location.pathname] || "Dashboard";

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {isTicketDetails ? (
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-white px-6">
            <Link
              to="/customer/tickets"
              className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-primary"
            >
              <ArrowLeft size={17} />
              Back to My Tickets
            </Link>

            <span className="text-sm font-semibold text-primary">
              #{ticketId}
            </span>
          </header>
        ) : (
          <Topbar title={title} />
        )}

        <main className="flex-1 p-6">
          <div
            className={`mx-auto w-full ${
              isTicketDetails ? "max-w-6xl" : "max-w-7xl"
            }`}
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
