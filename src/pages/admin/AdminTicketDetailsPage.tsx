
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  MessageSquare,
  TicketIcon,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import {
  getTickets,
  updateTicketStatus,
  type Ticket,
  type TicketStatus,
} from "../../services/ticketService";
import {
  getMessages,
  type TicketMessage,
} from "../../services/messageService";
import {
  getActivities,
  type Activity,
} from "../../services/activityService";

const getNextStatuses = (status: TicketStatus): TicketStatus[] => {
  const transitions: Record<TicketStatus, TicketStatus[]> = {
    open: ["in_progress"],
    in_progress: ["pending", "resolved"],
    pending: ["in_progress", "resolved"],
    resolved: ["closed"],
    closed: [],
  };

  return transitions[status];
};

const AdminTicketDetailsPage = () => {
  const navigate = useNavigate();
  const { ticketId } = useParams();
  const { accessToken } = useAuth();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchTicket = async () => {
      if (!accessToken) return;

      try {
        const tickets = await getTickets(accessToken);

        const selectedTicket = tickets.find(
          (item) => item.id === Number(ticketId),
        );

        if (!selectedTicket) {
          if (!ignore) {
            setError("Ticket not found.");
          }
          return;
        }

        const [ticketMessages, allActivities] = await Promise.all([
          getMessages(selectedTicket.id, accessToken),
          getActivities(accessToken),
        ]);

        const ticketActivities = allActivities
          .filter((activity) => activity.ticket_id === selectedTicket.id)
          .sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime(),
          );

        if (!ignore) {
          setTicket(selectedTicket);
          setMessages(ticketMessages);
          setActivities(ticketActivities);
        }
      } catch (error) {
        console.error("Failed to fetch ticket details:", error);

        if (!ignore) {
          setError("Unable to load ticket details. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchTicket();

    return () => {
      ignore = true;
    };
  }, [accessToken, ticketId]);

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!accessToken || !ticket) return;

    setUpdatingStatus(true);
    setStatusError("");

    try {
      const updatedTicket = await updateTicketStatus(
        ticket.id,
        newStatus,
        accessToken,
      );

      setTicket(updatedTicket);
    } catch (error) {
      console.error("Failed to update ticket status:", error);
      setStatusError("Unable to update ticket status. Please try again.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate("/admin/tickets")}
        className="w-fit"
        leftIcon={<ArrowLeft size={18} />}
      >
        Back to All Tickets
      </Button>

      {loading ? (
        <p className="text-sm text-text-secondary">
          Loading ticket details...
        </p>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      ) : ticket ? (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* LEFT: Main Content */}
          <div className="space-y-6 lg:col-span-2">

            {/* Ticket Information */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-text-secondary">
                    Ticket #{ticket.id}
                  </p>

                  <h1 className="mt-1 text-xl font-bold text-primary">
                    {ticket.subject}
                  </h1>

                  {ticket.category && (
                    <p className="mt-2 text-xs text-text-secondary">
                      Category: {ticket.category.name}
                    </p>
                  )}
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                  {ticket.status.replace("_", " ")}
                </span>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <h2 className="mb-2 text-sm font-semibold text-primary">
                  Description
                </h2>

                <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {ticket.description}
                </p>
              </div>
            </div>

            {/* Conversation */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="border-b border-gray-200 px-5 py-4">
                <h2 className="text-base font-semibold text-primary">
                  Conversation
                </h2>

                <p className="mt-1 text-xs text-text-secondary">
                  {messages.length}{" "}
                  {messages.length === 1 ? "message" : "messages"}
                </p>
              </div>

              <div className="space-y-5 p-5">
                {messages.length === 0 ? (
                  <p className="py-8 text-center text-sm text-text-secondary">
                    No messages in this conversation yet.
                  </p>
                ) : (
                  messages.map((message) => {
                    const isCustomer =
                      message.user?.role === "customer";

                    return (
                      <div
                        key={message.id}
                        className={`flex ${
                          isCustomer ? "justify-start" : "justify-end"
                        }`}
                      >
                        <div className="max-w-[85%] sm:max-w-[70%]">
                          <div
                            className={`mb-1 flex items-center gap-2 ${
                              isCustomer ? "" : "justify-end"
                            }`}
                          >
                            <span className="text-xs font-semibold text-gray-700">
                              {message.user?.name ?? "Unknown user"}
                            </span>

                            <span className="text-xs capitalize text-text-secondary">
                              {message.user?.role ?? "User"}
                            </span>
                          </div>

                          <div
                            className={`rounded-xl px-4 py-3 ${
                              isCustomer
                                ? "rounded-tl-none bg-gray-100 text-gray-800"
                                : "rounded-tr-none bg-primary text-white"
                            }`}
                          >
                            <p className="whitespace-pre-wrap text-sm leading-6">
                              {message.body}
                            </p>
                          </div>

                          <p
                            className={`mt-1 text-[11px] text-text-secondary ${
                              isCustomer ? "text-left" : "text-right"
                            }`}
                          >
                            {new Date(message.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Ticket Activity */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-base font-semibold text-primary">
                  Ticket Activity
                </h2>

                <p className="mt-1 text-xs text-text-secondary">
                  Recent updates and events for this ticket
                </p>
              </div>

              {activities.length === 0 ? (
                <p className="py-8 text-center text-sm text-text-secondary">
                  No activity found for this ticket.
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  {activities.map((activity) => {
                    const activityIcon =
                      activity.type === "ticket_created"
                        ? "bg-blue-50 text-blue-600"
                        : activity.type === "ticket_resolved"
                          ? "bg-green-50 text-green-600"
                          : "bg-amber-50 text-amber-600";

                    return (
                      <div key={activity.id} className="flex gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${activityIcon}`}
                        >
                          {activity.type === "ticket_created" ? (
                            <TicketIcon size={17} />
                          ) : activity.type === "ticket_resolved" ? (
                            <CheckCircle size={17} />
                          ) : (
                            <MessageSquare size={17} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800">
                            {activity.title}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            {activity.description}
                          </p>

                          {activity.sender_name && (
                            <p className="mt-1 text-xs text-text-secondary">
                              By {activity.sender_name}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-text-secondary">
                            {new Date(activity.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Sidebar */}
          <aside className="space-y-6">

            {/* Manage Ticket Status */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="text-base font-semibold text-primary">
                Manage Ticket Status
              </h2>

              <p className="mt-2 text-xs text-text-secondary">
                Current status
              </p>

              <span className="mt-2 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                {ticket.status.replace("_", " ")}
              </span>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="mb-3 text-xs font-medium text-gray-600">
                  Available next statuses
                </p>

                {getNextStatuses(ticket.status).length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {getNextStatuses(ticket.status).map((status) => (
                      <Button
                        key={status}
                        variant="outline"
                        size="sm"
                        disabled={updatingStatus}
                        loading={updatingStatus}
                        onClick={() => handleStatusChange(status)}
                      >
                        Mark as {status.replace("_", " ")}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-text-secondary">
                    This ticket is closed. No further status changes are
                    available.
                  </p>
                )}

                {statusError && (
                  <p className="mt-3 text-sm text-red-600">
                    {statusError}
                  </p>
                )}
              </div>
            </div>

            {/* Customer Details */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-primary">
                  Customer Details
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-xs text-text-secondary">
                    Customer Name
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {ticket.customer?.name ?? "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">
                    Username
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    @{ticket.customer?.username ?? "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">
                    Customer ID
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-gray-800">
                    {ticket.customer?.id ?? ticket.customer_id}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-3">
                <Button
                  variant="ghost"
                  onClick={() => navigate("/admin/customers")}
                  className="w-fit"
                  rightIcon={<ArrowRight size={16} />}
                >
                  View All Customers
                </Button>
              </div>
            </div>

            {/* Assigned Agent */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-primary">
                  Assigned Agent
                </h2>

                {ticket.assigned_to ? (
                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                    Assigned
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                    Unassigned
                  </span>
                )}
              </div>

              {ticket.assigned_to ? (
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs text-text-secondary">
                      Agent Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {ticket.assigned_to.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-text-secondary">
                      Username
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      @{ticket.assigned_to.username}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-text-secondary">
                      Agent ID
                    </p>
                    <p className="mt-1 break-all text-sm font-medium text-gray-800">
                      {ticket.assigned_to.id}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-text-secondary">
                  No agent has been assigned to this ticket yet.
                </p>
              )}

              <div className="mt-4 border-t border-gray-100 pt-3">
                <Button
                  variant="ghost"
                  onClick={() => navigate("/admin/agents")}
                  className="w-fit"
                  rightIcon={<ArrowRight size={16} />}
                >
                  View All Agents
                </Button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
};

export default AdminTicketDetailsPage;
