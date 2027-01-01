import { useEffect, useState } from "react";
import { Ticket, TicketCheck, Users, FolderOpen } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import {
  getTickets,
  type Ticket as TicketType,
} from "../../services/ticketService";
import { getAgents, type Agent } from "../../services/agentService";
import { getCategories, type Category } from "../../services/categoryService";
import { getActivities, type Activity } from "../../services/activityService";
import { getCustomers, type Customer } from "../../services/customerService";

import StatCard from "../../components/ui/StatCard";
import { useNavigate } from "react-router-dom";

interface DashboardData {
  tickets: TicketType[];
  agents: Agent[];
  categories: Category[];
  activities: Activity[];
  customers: Customer[];
}

const AdminDashboard = () => {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchDashboardData = async () => {
      if (!accessToken) return;

      try {
        const [tickets, agents, categories, activities, customers] =
          await Promise.all([
            getTickets(accessToken),
            getAgents(accessToken),
            getCategories(accessToken),
            getActivities(accessToken),
            getCustomers(accessToken),
          ]);

        if (!ignore) {
          setDashboardData({
            tickets,
            agents,
            categories,
            activities,
            customers,
          });
        }
      } catch (error) {
        console.error("Failed to fetch admin dashboard:", error);

        if (!ignore) {
          setError("Unable to load dashboard data. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      ignore = true;
    };
  }, [accessToken]);

  // Dashboard calculations
  const totalTickets = dashboardData?.tickets.length ?? 0;

  const openTickets =
    dashboardData?.tickets.filter((ticket) => ticket.status === "open")
      .length ?? 0;

  const inProgressTickets =
    dashboardData?.tickets.filter((ticket) => ticket.status === "in_progress")
      .length ?? 0;

  const resolvedTickets =
    dashboardData?.tickets.filter((ticket) => ticket.status === "resolved")
      .length ?? 0;

  const totalCustomers = dashboardData?.customers.length ?? 0;

  const activeAgents =
    dashboardData?.agents.filter((agent) => agent.is_active).length ?? 0;

  const ticketVolume = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const count =
      dashboardData?.tickets.filter((ticket) => {
        const createdAt = new Date(ticket.created_at);

        return createdAt.toDateString() === date.toDateString();
      }).length ?? 0;

    return {
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      count,
    };
  });

  const maxTicketCount = Math.max(...ticketVolume.map((item) => item.count), 1);

  const ticketStatus = [
    {
      label: "Open",
      count:
        dashboardData?.tickets.filter((ticket) => ticket.status === "open")
          .length ?? 0,
      color: "bg-blue-500",
    },
    {
      label: "In Progress",
      count:
        dashboardData?.tickets.filter(
          (ticket) => ticket.status === "in_progress",
        ).length ?? 0,
      color: "bg-amber-500",
    },
    {
      label: "Pending",
      count:
        dashboardData?.tickets.filter((ticket) => ticket.status === "pending")
          .length ?? 0,
      color: "bg-orange-500",
    },
    {
      label: "Resolved",
      count:
        dashboardData?.tickets.filter((ticket) => ticket.status === "resolved")
          .length ?? 0,
      color: "bg-green-500",
    },
    {
      label: "Closed",
      count:
        dashboardData?.tickets.filter((ticket) => ticket.status === "closed")
          .length ?? 0,
      color: "bg-gray-400",
    },
  ];

  const totalStatusTickets = ticketStatus.reduce(
    (total, item) => total + item.count,
    0,
  );

  const agentWorkload =
    dashboardData?.agents
      .filter((agent) => agent.is_active)
      .map((agent) => {
        const assignedTickets = dashboardData.tickets.filter(
          (ticket) => String(ticket.assigned_to_id) === String(agent.id),
        ).length;

        return {
          id: agent.id,
          name: agent.name,
          assignedTickets,
        };
      })
      .sort((a, b) => b.assignedTickets - a.assignedTickets) ?? [];

  const maxWorkload = Math.max(
    ...agentWorkload.map((agent) => agent.assignedTickets),
    1,
  );

  const recentTickets = [...(dashboardData?.tickets ?? [])]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div>
        <h1 className="text-2xl font-bold text-primary">
          Welcome back, {user?.name}!
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          Track ticket activity, customer requests, and agent workload across
          Deskly.
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <p className="text-sm text-text-secondary">Loading dashboard...</p>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      ) : dashboardData ? (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
              title="Total Tickets"
              value={totalTickets}
              description="All submitted tickets"
              icon={Ticket}
              iconColor="text-blue-600"
              iconBackground="bg-blue-50"
              variant="admin"
            />

            <StatCard
              title="Open Tickets"
              value={openTickets}
              description="Waiting to be handled"
              icon={FolderOpen}
              iconColor="text-amber-600"
              iconBackground="bg-amber-50"
              variant="admin"
            />
            <StatCard
              title="In Progress"
              value={inProgressTickets}
              description="Currently being handled"
              icon={Ticket}
              iconColor="text-amber-600"
              iconBackground="bg-amber-50"
              variant="admin"
            />

            <StatCard
              title="Resolved Tickets"
              value={resolvedTickets}
              description="Successfully resolved"
              icon={TicketCheck}
              iconColor="text-green-600"
              iconBackground="bg-green-50"
              variant="admin"
            />

            <StatCard
              title="Active Agents"
              value={activeAgents}
              description="Available support agents"
              icon={Users}
              iconColor="text-purple-600"
              iconBackground="bg-purple-50"
              variant="admin"
            />

            <StatCard
              title="Total Customers"
              value={totalCustomers}
              description="Registered customers"
              icon={Users}
              iconColor="text-indigo-600"
              iconBackground="bg-indigo-50"
              variant="admin"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* ticket vloume chart */}
            <div className="flex flex-col border rounded-xl border-gray-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-primary">
                  Ticket Volume (Last 7 Days)
                </h2>

                <span className="text-xs text-text-secondary">
                  {(
                    ticketVolume.reduce(
                      (total, item) => total + item.count,
                      0,
                    ) / 7
                  ).toFixed(1)}{" "}
                  avg/day
                </span>
              </div>

              {/* Bar chart */}
              <div className="flex flex-1 items-end gap-4 border-b border-gray-100 pb-2">
                {ticketVolume.map((item, index) => {
                  const barHeight =
                    item.count > 0
                      ? Math.max((item.count / maxTicketCount) * 140, 12)
                      : 4;

                  return (
                    <div
                      key={item.day}
                      className="flex flex-1 flex-col items-center justify-end gap-2"
                    >
                      <div className="flex h-40 w-full items-end justify-center">
                        <div
                          className={`w-full max-w-12 rounded-t-sm transition-all ${
                            index === 6 ? "bg-amber-500" : "bg-indigo-100"
                          }`}
                          style={{ height: `${barHeight}px` }}
                          title={`${item.count} tickets`}
                        />
                      </div>

                      <span
                        className={`text-xs ${
                          index === 6
                            ? "font-semibold text-primary"
                            : "text-text-secondary"
                        }`}
                      >
                        {index === 6 ? "Today" : item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* status distribution */}
            <div className="border rounded-xl border-gray-200 bg-white p-5">
              <div className="mb-6">
                <h2 className="text-base font-semibold text-primary">
                  Ticket Status Distribution
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Overview of all ticket statuses
                </p>
              </div>

              <div className="space-y-5">
                {ticketStatus.map((item) => {
                  const percentage =
                    totalStatusTickets > 0
                      ? (item.count / totalStatusTickets) * 100
                      : 0;

                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                          />
                          <span className="text-sm font-medium text-gray-700">
                            {item.label}
                          </span>
                        </div>

                        <span className="text-sm font-semibold text-primary">
                          {item.count}
                          <span className="ml-2 text-xs font-normal text-gray-400">
                            {percentage.toFixed(0)}%
                          </span>
                        </span>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Agent Workload */}
            <div className="border rounded-xl border-gray-200 h-fit bg-white p-5 xl:col-span-4">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-primary">
                  Agent Workload
                </h2>

                <span className="text-xs text-text-secondary">
                  {agentWorkload.length} active agents
                </span>
              </div>

              {agentWorkload.length === 0 ? (
                <p className="py-6 text-center text-sm text-text-secondary">
                  No active agents found.
                </p>
              ) : (
                <div className="space-y-5">
                  {agentWorkload.map((agent) => {
                    const percentage =
                      (agent.assignedTickets / maxWorkload) * 100;

                    return (
                      <div key={agent.id}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">
                            {agent.name}
                          </span>

                          <span className="text-xs text-text-secondary">
                            {agent.assignedTickets} assigned
                          </span>
                        </div>

                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {/* Recent Tickets */}
            <div className="border rounded-xl border-gray-200 bg-white xl:col-span-8">
              {/* Table Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                <h2 className="text-base font-semibold text-primary">
                  Recent Tickets
                </h2>

                <button
                  type="button"
                  className="text-sm font-semibold text-primary hover:text-secondary"
                  onClick={() => navigate("/admin/tickets")}
                >
                  Manage all tickets
                </button>
              </div>

              {recentTickets.length === 0 ? (
                <p className="p-6 text-center text-sm text-text-secondary">
                  No tickets found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500">
                      <tr>
                        <th className="px-4 py-3 font-semibold">ID</th>
                        <th className="px-4 py-3 font-semibold">Subject</th>
                        <th className="px-4 py-3 font-semibold">Agent</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {recentTickets.map((ticket) => (
                        <tr
                          key={ticket.id}
                          className="cursor-pointer transition-colors hover:bg-gray-50"
                          onClick={() => navigate(`/admin/tickets/${ticket.id}`)}
                        >
                          <td className="whitespace-nowrap px-4 py-4 font-semibold text-primary">
                            #{ticket.id}
                          </td>

                          <td className="min-w-48 px-4 py-4 text-gray-700">
                            {ticket.subject}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                            {ticket.assigned_to?.name ?? "Unassigned"}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4">
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-700">
                              {ticket.status.replace("_", " ")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AdminDashboard;
