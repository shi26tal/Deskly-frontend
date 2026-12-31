import { useEffect, useMemo, useState } from "react";
import {
  Ticket,
  Clock,
  CheckCircle2,
  Inbox,
  ArrowRight,
  MessageCircle,
  CheckCircle,
  Ticket as TicketIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  getTickets,
  type Ticket as TicketType,
} from "../../services/ticketService";
import { getActivities, type Activity } from "../../services/activityService";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";

const AgentDashboard = () => {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    const fetchAgentTickets = async () => {
      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        const data = await getTickets(accessToken);
        setTickets(data);
      } catch {
        setError("Unable to load your assigned tickets.");
      } finally {
        setLoading(false);
      }
    };

    fetchAgentTickets();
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
      } catch {
        console.error("Unable to load recent activities.");
      } finally {
        setActivityLoading(false);
      }
    };

    fetchActivities();
  }, [accessToken]);

  const stats = useMemo(() => {
    const today = new Date().toDateString();

    return {
      assigned: tickets.length,
      open: tickets.filter((ticket) => ticket.status === "open").length,
      inProgress: tickets.filter((ticket) => ticket.status === "in_progress")
        .length,
      resolvedToday: tickets.filter(
        (ticket) =>
          ticket.status === "resolved" &&
          ticket.resolved_at &&
          new Date(ticket.resolved_at).toDateString() === today,
      ).length,
    };
  }, [tickets]);

  const recentTickets = useMemo(() => {
    return [...tickets]
      .sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      )
      .slice(0, 5);
  }, [tickets]);

  const attentionTickets = useMemo(() => {
    return tickets
      .filter(
        (ticket) => ticket.status === "open" || ticket.status === "pending",
      )
      .sort(
        (a, b) =>
          new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime(),
      )
      .slice(0, 3);
  }, [tickets]);

  const workload = useMemo(() => {
    const statuses = [
      { label: "Open", status: "open", color: "bg-blue-500" },
      {
        label: "In Progress",
        status: "in_progress",
        color: "bg-amber-500",
      },
      { label: "Pending", status: "pending", color: "bg-orange-500" },
      { label: "Resolved", status: "resolved", color: "bg-green-500" },
      { label: "Closed", status: "closed", color: "bg-gray-400" },
    ] as const;

    return statuses.map((item) => {
      const count = tickets.filter(
        (ticket) => ticket.status === item.status,
      ).length;

      return {
        ...item,
        count,
        percentage: tickets.length > 0 ? (count / tickets.length) * 100 : 0,
      };
    });
  }, [tickets]);

  const getStatusStyle = (status: TicketType["status"]) => {
    switch (status) {
      case "open":
        return "bg-blue-50 text-blue-700";
      case "in_progress":
        return "bg-amber-50 text-amber-700";
      case "pending":
        return "bg-orange-50 text-orange-700";
      case "resolved":
        return "bg-green-50 text-green-700";
      case "closed":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatStatus = (status: TicketType["status"]) =>
    status.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

  const getActivityIcon = (activity: Activity) => {
    switch (activity.type) {
      case "message":
        return <MessageCircle size={17} className="text-blue-600" />;
      case "ticket_resolved":
        return <CheckCircle size={17} className="text-green-600" />;
      default:
        return <TicketIcon size={17} className="text-amber-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            Your support queue, {user?.name?.split(" ")[0] || "Agent"}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Here's an overview of your assigned tickets and recent activity.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          rightIcon={<ArrowRight size={16} />}
          onClick={() => navigate("/agent/tickets")}
        >
          Open Full Queue
        </Button>
      </div>

      {/* KPI cards */}
      {loading ? (
        <p className="text-sm text-text-secondary">Loading dashboard...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Assigned Tickets"
            value={stats.assigned}
            description="Total assigned to you"
            icon={Inbox}
            iconColor="text-primary"
            iconBackground="bg-primary/10"
          />

          <StatCard
            title="Open Tickets"
            value={stats.open}
            description="Waiting to be handled"
            icon={Ticket}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="In Progress"
            value={stats.inProgress}
            description="Currently being handled"
            icon={Clock}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Resolved Today"
            value={stats.resolvedToday}
            description="Resolved during today"
            icon={CheckCircle2}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />
        </div>
      )}

      {/* Main dashboard columns */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 xl:col-span-2">
          {/* Tickets requiring attention */}
          <section className="overflow-hidden rounded-xl border border-border bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-primary">
                  Tickets Requiring Attention
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Open and pending tickets that may need follow-up.
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                {attentionTickets.length} Showing
              </span>
            </div>

            {loading ? (
              <p className="px-5 py-8 text-center text-sm text-text-secondary">
                Loading tickets...
              </p>
            ) : error ? (
              <p className="px-5 py-8 text-center text-sm text-red-600">
                Unable to load tickets.
              </p>
            ) : attentionTickets.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-text-secondary">
                You're all caught up! No tickets require attention.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {attentionTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-background/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-secondary">
                          #{ticket.id}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(ticket.status)}`}
                        >
                          {formatStatus(ticket.status)}
                        </span>

                        <span className="text-xs text-text-secondary">
                          {ticket.customer.name}
                        </span>
                      </div>

                      <p className="truncate text-sm font-medium text-primary">
                        {ticket.subject}
                      </p>

                      <p className="mt-1 text-xs text-text-secondary">
                        {ticket.category.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recently assigned */}
          <section className="overflow-hidden rounded-xl border border-border bg-white">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-primary">
                  Recently Assigned
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Recently updated tickets assigned to you.
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/agent/tickets")}
              >
                View all
                <ArrowRight size={16} />
              </Button>
            </div>

            {loading ? (
              <p className="px-5 py-10 text-center text-sm text-text-secondary">
                Loading tickets...
              </p>
            ) : error ? (
              <p className="px-5 py-10 text-center text-sm text-red-600">
                Unable to load tickets.
              </p>
            ) : recentTickets.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-primary">
                  No tickets assigned yet
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  Your assigned tickets will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-background">
                    <tr className="text-xs font-semibold text-text-secondary">
                      <th className="whitespace-nowrap px-5 py-3">Ticket ID</th>
                      <th className="px-5 py-3">Subject</th>
                      <th className="whitespace-nowrap px-5 py-3">Customer</th>
                      <th className="whitespace-nowrap px-5 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {recentTickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        onClick={() => navigate(`/agent/tickets/${ticket.id}`)}
                        className="transition-colors hover:bg-background/70 cursor-pointer"
                      >
                        <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-secondary">
                          #{ticket.id}
                        </td>

                        <td className="min-w-48 px-5 py-4">
                          <p className="text-sm font-medium text-primary">
                            {ticket.subject}
                          </p>
                          <p className="mt-1 text-xs text-text-secondary">
                            {ticket.category.name}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
                          {ticket.customer.name}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(ticket.status)}`}
                          >
                            {formatStatus(ticket.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Workload overview */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold text-primary">
              Workload Overview
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Distribution of your assigned tickets by status.
            </p>

            {loading ? (
              <p className="mt-5 text-sm text-text-secondary">
                Loading workload...
              </p>
            ) : error ? (
              <p className="mt-5 text-sm text-red-600">
                Unable to load workload.
              </p>
            ) : (
              <div className="mt-5 space-y-5">
                {workload.map((item) => (
                  <div key={item.status}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-text-secondary">
                        {item.label}
                      </span>

                      <span className="text-xs font-semibold text-primary">
                        {item.count} ({Math.round(item.percentage)}%)
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent activity */}
          <section className="rounded-xl border border-border bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-primary">
                Recent Activity
              </h2>
              <Button
                variant="ghost"
                size="sm"
                rightIcon={<ArrowRight size={16} />}
                onClick={() => navigate("/agent/notifications")}
              >
                View All
              </Button>
            </div>

            {activityLoading ? (
              <p className="mt-5 text-sm text-text-secondary">
                Loading activities...
              </p>
            ) : activities.length === 0 ? (
              <p className="mt-5 text-sm text-text-secondary">
                No recent activity yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {activities.slice(0, 3).map((activity) => (
                  <div
                    key={activity.id}
                    onClick={() =>
                      navigate(`/agent/tickets/${activity.ticket_id}`)
                    }
                    className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0 cursor-pointer"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background">
                      {getActivityIcon(activity)}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-primary">
                        {activity.title}
                      </p>

                      <p className="mt-1 text-xs text-text-secondary">
                        #{activity.ticket_id} · {activity.ticket_subject}
                      </p>

                      <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                        {activity.description}
                      </p>

                      <span className="mt-2 block text-xs text-text-secondary">
                        {new Date(activity.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
