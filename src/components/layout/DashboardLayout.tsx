import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../dashboard/Sidebar";
import Topbar from "../dashboard/Topbar";

const DashboardLayout = () => {
  const location = useLocation();

  const pageTitles: Record<string, string> = {
    "/customer/dashboard": "Customer dashboard",
    "/agent/dashboard": "Agent dashboard",
    "/admin/dashboard": "Admin dashboard",
  };

  const title = pageTitles[location.pathname] || "Dashboard";

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} />

        <main className="flex-1 p-6">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;