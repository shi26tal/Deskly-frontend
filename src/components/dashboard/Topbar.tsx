
import { ChevronRight, Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";

interface TopbarProps {
  title: string;
}

const Topbar = ({ title }: TopbarProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isCreateTicket =
    location.pathname === "/customer/tickets/create";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-white px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        {user?.role === "customer" && (
          <>
            {isCreateTicket ? (
              <>
                <button
                  onClick={() => navigate("/customer/tickets")}
                  className="text-sm font-semibold text-primary transition hover:text-secondary"
                >
                  My Tickets
                </button>

                <ChevronRight
                  size={16}
                  className="text-text-secondary"
                />
              </>
            ) : (
              <>
                <button onClick={() => navigate("/customer/dashboard")} className="text-sm font-semibold text-primary transition hover:text-secondary">
                  Customer Portal
                </button>

                <ChevronRight
                  size={16}
                  className="text-text-secondary"
                />
              </>
            )}
          </>
        )}

        <h1 className="text-sm font-medium text-text-secondary">
          {title}
        </h1>
      </div>

      {/* Create Ticket Button */}
      {user?.role === "customer" && !isCreateTicket && (
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus size={17} />}
          className="rounded-lg font-semibold"
          onClick={() => navigate("/customer/tickets/create")}
        >
          Create new ticket
        </Button>
      )}
    </header>
  );
};

export default Topbar;
