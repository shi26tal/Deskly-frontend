import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { getTickets, type Ticket } from "../../services/ticketService";

const AgentTicketsPage = () => {
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  // Ticket data
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("newest_updated");

  // Pagination
  const [page, setPage] = useState(1);
  const ticketsPerPage = 10;

  // Fetch assigned tickets from Rails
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
        console.error("Failed to fetch assigned tickets:", error);
        setError("Unable to load assigned tickets.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [accessToken]);

  // Get unique categories from assigned tickets
  const categories = useMemo(() => {
    const uniqueCategories = new Map<number, string>();

    tickets.forEach((ticket) => {
      uniqueCategories.set(ticket.category.id, ticket.category.name);
    });

    return Array.from(uniqueCategories, ([id, name]) => ({
      id,
      name,
    }));
  }, [tickets]);

  // Search, filter and sort tickets
  const filteredTickets = useMemo(() => {
    let result = [...tickets];

    const searchTerm = search.trim().toLowerCase();

    if (searchTerm) {
      result = result.filter(
        (ticket) =>
          String(ticket.id).includes(searchTerm) ||
          ticket.subject.toLowerCase().includes(searchTerm) ||
          ticket.customer.name.toLowerCase().includes(searchTerm),
      );
    }

    if (status !== "all") {
      result = result.filter((ticket) => ticket.status === status);
    }

    if (categoryId !== "all") {
      result = result.filter(
        (ticket) => String(ticket.category.id) === categoryId,
      );
    }

    result.sort((a, b) => {
      if (sortBy === "oldest_updated") {
        return (
          new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()
        );
      }

      if (sortBy === "newest_created") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }

      return (
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    });

    return result;
  }, [tickets, search, status, categoryId, sortBy]);

  // Reset to first page when filters change
//   useEffect(() => {
//     setPage(1);
//   }, [search, status, categoryId, sortBy]);

  const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);

  const paginatedTickets = filteredTickets.slice(
    (page - 1) * ticketsPerPage,
    page * ticketsPerPage,
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">Assigned tickets</h1>

      <p className="mt-2 text-sm text-text-secondary">
       Filter by status, priority, or category and sort by date to manage your daily queue.
      </p>

      {loading && <p className="mt-6">Loading assigned tickets...</p>}

      {!loading && error && (
        <p className="mt-6 text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && (
        <p className="mt-6 text-sm text-text-secondary">
          {filteredTickets.length} assigned tickets found.
        </p>
      )}

      {/* Search and filters */}
      <div className="mt-6 rounded-t-xl border border-border bg-white p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="lg:col-span-1">
            <label className="mb-2 block text-sm font-medium text-primary">
              Search tickets
            </label>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, subject, customer..."
              className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-secondary"
            />
          </div>

          {/* Status filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-primary">
              Status
            </label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {/* Category filter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-primary">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm"
            >
              <option value="all">All categories</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="mb-2 block text-sm font-medium text-primary">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm"
            >
              <option value="newest_updated">Recently updated</option>
              <option value="oldest_updated">Oldest updated</option>
              <option value="newest_created">Recently created</option>
            </select>
          </div>
        </div>
      </div>

      {/* Assigned Tickets Table */}
      <div className="overflow-hidden rounded-b-xl border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="font-semibold text-primary">All Assigned Tickets</h2>
            <p className="mt-1 text-sm text-text-secondary">
              {filteredTickets.length} tickets found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-text-secondary">
            Loading tickets...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-red-600">{error}</div>
        ) : paginatedTickets.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-medium text-primary">No tickets found</p>
            <p className="mt-1 text-sm text-text-secondary">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-text-secondary">
                <tr>
                  <th className="px-5 py-4">Ticket ID</th>
                  <th className="px-5 py-4">Subject</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Last Updated</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {paginatedTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => navigate(`/agent/tickets/${ticket.id}`)}
                    className="cursor-pointer transition-colors hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-secondary">
                      #{ticket.id}
                    </td>

                    <td className="min-w-48 px-5 py-4 font-medium text-primary">
                      {ticket.subject}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {ticket.customer.name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {ticket.category.name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          ticket.status === "open"
                            ? "bg-amber-50 text-amber-700"
                            : ticket.status === "in_progress"
                              ? "bg-blue-50 text-blue-700"
                              : ticket.status === "pending"
                                ? "bg-orange-50 text-orange-700"
                                : "bg-green-50 text-green-700"
                        }`}
                      >
                        {ticket.status
                          .replace("_", " ")
                          .replace(/\b\w/g, (char) => char.toUpperCase())}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {new Date(ticket.created_at).toLocaleDateString()}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {new Date(ticket.updated_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 0 && (
          <div className="flex items-center justify-between border-t border-border px-5 py-4">
            <p className="text-sm text-text-secondary">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={page === 1}
                className="rounded-lg border border-border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={page === totalPages}
                className="rounded-lg border border-border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>


    </div>
  );
};

export default AgentTicketsPage;
