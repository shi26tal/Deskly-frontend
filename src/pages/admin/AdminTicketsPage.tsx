
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import {
  getTickets,
  type Ticket as TicketType,
} from "../../services/ticketService";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

const AdminTicketsPage = () => {
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [agentFilter, setAgentFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const ticketsPerPage = 10;

  // Fetch all tickets
  useEffect(() => {
    let ignore = false;

    const fetchTickets = async () => {
      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        const data = await getTickets(accessToken);

        if (!ignore) {
          setTickets(data);
        }
      } catch {
        if (!ignore) {
          setError("Unable to load tickets. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchTickets();

    return () => {
      ignore = true;
    };
  }, [accessToken]);

  // Filter tickets
  const filteredTickets = tickets.filter((ticket) => {
    const searchTerm = search.toLowerCase().trim();

    const matchesSearch =
      String(ticket.id).includes(searchTerm) ||
      ticket.subject.toLowerCase().includes(searchTerm) ||
      ticket.customer.name.toLowerCase().includes(searchTerm);

    const matchesStatus =
      statusFilter === "all" || ticket.status === statusFilter;

    const matchesAgent =
      agentFilter === "all" || ticket.assigned_to_id === agentFilter;

    return matchesSearch && matchesStatus && matchesAgent;
  });

  // Pagination
  const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);

  const startIndex = (currentPage - 1) * ticketsPerPage;

  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + ticketsPerPage,
  );

  // Get unique assigned agents
  const agents = Array.from(
    new Map(
      tickets
        .filter((ticket) => ticket.assigned_to)
        .map((ticket) => [ticket.assigned_to!.id, ticket.assigned_to!]),
    ).values(),
  );

  // Status badge styling
  const getStatusStyle = (status: TicketType["status"]) => {
    const styles = {
      open: "bg-blue-50 text-blue-700",
      in_progress: "bg-amber-50 text-amber-700",
      pending: "bg-orange-50 text-orange-700",
      resolved: "bg-green-50 text-green-700",
      closed: "bg-gray-100 text-gray-600",
    };

    return styles[status];
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <p className="text-sm text-gray-500">Loading tickets...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">All Tickets</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage and monitor all customer support tickets.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 rounded-t-xl border border-gray-200 mb-0 bg-white p-5 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <Input
            placeholder="Search by ID, subject or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            leftIcon={<Search size={18} />}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-11 rounded-lg border border-gray-200 bg-white px-4 text-sm text-gray-700 outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/10"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={agentFilter}
          onChange={(e) => {
            setAgentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="h-11 rounded-lg border border-gray-200 bg-white px-4 text-sm text-gray-700 outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/10"
        >
          <option value="all">All Agents</option>

          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tickets Table */}
      <div className="overflow-hidden rounded-b-xl border border-t-0 border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-262.5 text-left text-sm">
            <thead className="border-b border-gray-200 bg-background text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4">Ticket ID</th>
                <th className="px-5 py-4">Subject</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Assigned Agent</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => navigate(`/admin/tickets/${ticket.id}`)}
                  className="cursor-pointer transition-colors hover:bg-gray-50/80"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-primary">
                    #{ticket.id}
                  </td>

                  <td className="min-w-48 px-5 py-4 font-medium text-gray-800">
                    {ticket.subject}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {ticket.customer.name}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {ticket.category.name}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {ticket.assigned_to?.name ?? "Unassigned"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyle(ticket.status)}`}
                    >
                      {ticket.status.replace("_", " ")}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </td>

                  <td className="px-5 py-4 text-gray-400">
                    <ChevronRight size={18} />
                  </td>
                </tr>
              ))}

              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <Search size={28} className="mb-3 text-gray-300" />
                      <p className="font-medium text-gray-700">
                        No tickets found
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Try changing your search or filters.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-medium text-gray-700">
              {filteredTickets.length === 0 ? 0 : startIndex + 1}-
              {Math.min(startIndex + ticketsPerPage, filteredTickets.length)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-700">
              {filteredTickets.length}
            </span>{" "}
            tickets
          </p>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>

            <span className="whitespace-nowrap text-sm text-gray-600">
              Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTicketsPage;
