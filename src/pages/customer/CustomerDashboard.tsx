import {
  Clock,
  LoaderCircle,
  CheckCircle,
  MessageCircle,
  TicketIcon,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import { getTickets } from "../../services/ticketService";
import type { Ticket } from "../../services/ticketService";
import { useNavigate } from "react-router-dom";
import { getActivities, type Activity } from "../../services/activityService";
import Button from "../../components/ui/Button";

const CustomerDashboard = () => {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      if (!accessToken) return;

      try {
        setLoading(true);
        setError("");

        const data = await getTickets(accessToken);
        setTickets(data);
      } catch (error) {
        console.error("Failed to fetch tickets:", error);
        setError("Unable to load your tickets. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [accessToken]);

  useEffect(() => {
    const fetchActivities = async () => {
      if (!accessToken) {
        setActivityLoading(false);
        return;
      }

      try {
        const data = await getActivities(accessToken);
        setActivities(data);
      } catch (error) {
        console.error("Failed to fetch activities:", error);
      } finally {
        setActivityLoading(false);
      }
    };

    fetchActivities();
  }, [accessToken]);

  const stats = [
    {
      label: "Total Tickets",
      value: tickets.length,
      description: "All tickets submitted",
      icon: TicketIcon,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Open Tickets",
      value: tickets.filter((ticket) => ticket.status === "open").length,
      description: "Awaiting response",
      icon: Clock,
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      label: "In Progress",
      value: tickets.filter((ticket) => ticket.status === "in_progress").length,
      description: "Currently being handled",
      icon: LoaderCircle,
      iconStyle: "bg-purple-50 text-purple-600",
    },
    {
      label: "Resolved",
      value: tickets.filter((ticket) => ticket.status === "resolved").length,
      description: "Successfully completed",
      icon: CheckCircle,
      iconStyle: "bg-green-50 text-green-600",
    },
  ];
  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <section>
        <h2 className="text-2xl font-bold text-primary">
          Welcome back, {user?.name}!
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          Track your support requests and stay updated on their progress.
        </p>
      </section>

      {/* Loading state */}
      {loading && (
        <p className="text-sm text-text-secondary">Loading your tickets...</p>
      )}

      {/* Error state */}
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
      )}

      {/* Ticket summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-secondary">
                  {stat.label}
                </p>

                <div className={`rounded-lg p-2.5 ${stat.iconStyle}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h3 className="mt-4 text-3xl font-bold text-primary">
                {stat.value}
              </h3>

              <p className="mt-1 text-xs text-text-secondary">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Recent Tickets */}
      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-xl border border-border bg-white">
          {/* Section Header */}
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 className="font-semibold text-primary">Recent Tickets</h3>

            <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/customer/tickets")}
              >
                View all Tickets
              </Button>
          </div>

          {/* Tickets Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left">
              <thead className="bg-background">
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-xs font-semibold text-text-secondary">
                    Ticket ID
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-text-secondary">
                    Subject
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-text-secondary">
                    Category
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-text-secondary">
                    Status
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-text-secondary">
                    Assigned Agent
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-text-secondary">
                    Last Updated
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {!loading && tickets.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-text-secondary"
                    >
                      You haven't created any tickets yet.
                    </td>
                  </tr>
                )}

                {tickets.slice(0, 5).map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => navigate(`/customer/tickets/${ticket.id}`)}
                    className="cursor-pointer transition-colors hover:bg-background"
                  >
                    <td className="px-4 py-4 text-sm font-semibold text-primary">
                      #{ticket.id}
                    </td>

                    <td className="px-4 py-4 text-sm font-medium text-primary">
                      {ticket.subject}
                    </td>

                    <td className="px-4 py-4 text-xs text-text-secondary">
                      {ticket.category?.name ?? "Uncategorized"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          ticket.status === "resolved" ||
                          ticket.status === "closed"
                            ? "bg-success-container text-on-success-container"
                            : ticket.status === "in_progress"
                              ? "bg-warning-container text-on-warning-container"
                              : "bg-secondary-container text-on-secondary-container"
                        }`}
                      >
                        {ticket.status
                          .replace("_", " ")
                          .replace(/\b\w/g, (char) => char.toUpperCase())}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-text-secondary">
                      {ticket.assigned_to?.name || "Unassigned"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-xs text-text-secondary">
                      {new Date(ticket.updated_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Ticket Activity */}
        <div className="rounded-xl border border-border bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-semibold text-primary">Recent Activity</h3>
            <button
              onClick={() => navigate("/customer/notifications")}
              className="text-[10px] font-medium text-secondary hover:text-primary"
            >
              View all
            </button>
          </div>

          {activityLoading ? (
            <p className="py-4 text-sm text-text-secondary">
              Loading activities...
            </p>
          ) : activities.length === 0 ? (
            <p className="py-4 text-sm text-text-secondary">
              No recent activity yet.
            </p>
          ) : (
            <div className="space-y-6">
              {activities.slice(0, 3).map((activity) => {
                const Icon =
                  activity.type === "message"
                    ? MessageCircle
                    : activity.type === "ticket_resolved"
                      ? CheckCircle
                      : TicketIcon;

                const iconStyle =
                  activity.type === "message"
                    ? "text-blue-600 bg-blue-50"
                    : activity.type === "ticket_resolved"
                      ? "text-green-600 bg-green-50"
                      : "text-amber-600 bg-amber-50";

                return (
                  <div
                    key={activity.id}
                    onClick={() =>
                      navigate(`/customer/tickets/${activity.ticket_id}`)
                    }
                    className="flex cursor-pointer gap-3"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconStyle}`}
                    >
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-primary">
                        {activity.title}
                      </p>

                      <p className="mt-1 text-xs font-medium text-secondary">
                        #{activity.ticket_id}
                      </p>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-text-secondary">
                        {activity.description}
                      </p>

                      <p className="mt-2 text-xs text-text-secondary">
                        {new Date(activity.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default CustomerDashboard;
