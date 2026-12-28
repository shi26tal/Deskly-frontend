import { useEffect, useState } from "react";
import { Search, Ticket as TicketIcon, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";
import { getTickets } from "../../services/ticketService";
import type { Ticket } from "../../services/ticketService";

const MyTicketsPage = () => {
  const navigate = useNavigate();
  const { accessToken } = useAuth();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const fetchTickets = async () => {
      if (!accessToken) {
        setLoading(false);
        return;
      }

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

  const filteredTickets = tickets.filter((ticket) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      `dsk-${ticket.id}`.includes(query) ||
      String(ticket.id).includes(query) ||
      ticket.subject.toLowerCase().includes(query) ||
      ticket.category?.name.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "open":
        return "bg-amber-50 text-amber-700";
      case "in_progress":
        return "bg-blue-50 text-blue-700";
      case "pending":
        return "bg-orange-50 text-orange-700";
      case "resolved":
      case "closed":
        return "bg-green-50 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatStatus = (status: string) =>
    status.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

  const totalTickets = tickets.length;

  const activeTickets = tickets.filter(
    (ticket) => !["resolved", "closed"].includes(ticket.status),
  ).length;

  const resolvedTickets = tickets.filter((ticket) =>
    ["resolved", "closed"].includes(ticket.status),
  ).length;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h2 className="text-2xl font-bold text-primary">My Tickets</h2>
        <p className="mt-1 text-sm text-text-secondary">
          View and manage all your support requests.
        </p>
      </div>

      {/* Ticket summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Tickets", value: totalTickets },
          { label: "Active Tickets", value: activeTickets },
          { label: "Resolved", value: resolvedTickets },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border bg-white p-5"
          >
            <p className="text-sm font-medium text-text-secondary">
              {item.label}
            </p>

            <p className="mt-2 text-2xl font-bold text-primary">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Ticket list */}
      <section className="overflow-hidden rounded-xl border border-border bg-white">
        {/* Search and filters */}
        <div className="border-b border-border p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                leftIcon={<Search size={18} />}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by ID, subject or category..."
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-primary outline-none transition focus:border-secondary"
              >
                <option value="All">All statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>

              {(search || statusFilter !== "All") && (
                <Button
                  variant="ghost"
                  size="md"
                  leftIcon={<RotateCcw size={15} />}
                  onClick={resetFilters}
                >
                  Reset filters
                </Button>
              )}
            </div>
          </div>

          {/* <div className="mt-4">
            <p className="text-xs text-text-secondary">
              {filteredTickets.length} tickets found
            </p>
          </div> */}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 text-left">
            <thead className="bg-background">
              <tr className="border-b border-border">
                {[
                  "Ticket ID",
                  "Subject",
                  "Category",

                  "Status",
                  "Assigned Agent",
                  "Last Updated",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-text-secondary"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-text-secondary"
                  >
                    Loading your tickets...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-red-600"
                  >
                    {error}
                  </td>
                </tr>
              ) : filteredTickets.length > 0 ? (
                filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => navigate(`/customer/tickets/${ticket.id}`)}
                    className="cursor-pointer transition-colors hover:bg-background"
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-secondary">
                      #{ticket.id}
                    </td>

                    <td className="max-w-xs px-5 py-4 text-sm font-medium text-primary">
                      {ticket.subject}
                    </td>

                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {ticket.category?.name ?? "Uncategorized"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(ticket.status)}`}
                      >
                        {formatStatus(ticket.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {ticket.assigned_to?.name ?? "Unassigned"}
                    </td>

                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {new Date(ticket.updated_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <TicketIcon
                      size={32}
                      className="mx-auto mb-3 text-text-secondary"
                    />

                    <p className="text-sm font-medium text-primary">
                      No matching tickets
                    </p>

                    <p className="mt-1 text-xs text-text-secondary">
                      Try clearing your search query or adjusting the status
                      filter.
                    </p>

                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<RotateCcw size={15} />}
                      onClick={resetFilters}
                      className="mt-4"
                    >
                      Reset filters
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default MyTicketsPage;
