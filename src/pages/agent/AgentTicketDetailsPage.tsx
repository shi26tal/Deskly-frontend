import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Send } from "lucide-react";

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
  createMessage,
  type TicketMessage,
} from "../../services/messageService";

const AgentTicketDetailsPage = () => {
  const { ticketId } = useParams();
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);

  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [error, setError] = useState("");
  const [messagesError, setMessagesError] = useState("");

  const [newMessage, setNewMessage] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>("open");
  const [savingStatus, setSavingStatus] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  // Fetch the selected ticket
  useEffect(() => {
    const fetchTicket = async () => {
      if (!accessToken || !ticketId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getTickets(accessToken);

        const selectedTicket = data.find(
          (item) => item.id === Number(ticketId),
        );

        if (!selectedTicket) {
          setTicket(null);
          setError("Ticket not found or not assigned to you.");
          return;
        }

        setTicket(selectedTicket);
        setSelectedStatus(selectedTicket.status);
      } catch (error) {
        console.error("Failed to fetch ticket:", error);
        setError("Unable to load ticket details.");
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [accessToken, ticketId]);

  // Fetch conversation messages
  useEffect(() => {
    const fetchTicketMessages = async () => {
      if (!accessToken || !ticketId) {
        setMessagesLoading(false);
        return;
      }

      try {
        setMessagesLoading(true);
        setMessagesError("");

        const data = await getMessages(Number(ticketId), accessToken);

        setMessages(data);
      } catch (error) {
        console.error("Failed to fetch messages:", error);
        setMessagesError("Unable to load conversation.");
      } finally {
        setMessagesLoading(false);
      }
    };

    fetchTicketMessages();
  }, [accessToken, ticketId]);

  // Update ticket status
  const handleStatusUpdate = async () => {
    if (!ticket || !accessToken) return;

    if (selectedStatus === ticket.status) return;

    try {
      setSavingStatus(true);
      setError("");

      const updatedTicket = await updateTicketStatus(
        ticket.id,
        selectedStatus,
        accessToken,
      );

      setTicket((currentTicket) =>
        currentTicket ? { ...currentTicket, ...updatedTicket } : updatedTicket,
      );

      setSelectedStatus(updatedTicket.status);
    } catch (error) {
      console.error("Failed to update ticket status:", error);
      setError("Unable to update ticket status. Please try again.");
      setSelectedStatus(ticket.status);
    } finally {
      setSavingStatus(false);
    }
  };

  // Send public reply
  const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedMessage = newMessage.trim();

    if (!trimmedMessage || !accessToken || !ticket) return;

    if (ticket.status === "closed") return;

    try {
      setSendingMessage(true);
      setMessagesError("");

      const createdMessage = await createMessage(
        ticket.id,
        trimmedMessage,
        accessToken,
      );

      // Add the logged-in agent's details to the response.
      const messageWithUser: TicketMessage = {
        ...createdMessage,
        user: {
          id: user?.id ?? createdMessage.user_id,
          name: user?.name ?? "You",
          username: user?.username ?? "",
          role: user?.role ?? "agent",
        },
      };

      setMessages((previousMessages) => [...previousMessages, messageWithUser]);

      setNewMessage("");
    } catch (error) {
      console.error("Failed to send reply:", error);
      setMessagesError("Unable to send your reply. Please try again.");
    } finally {
      setSendingMessage(false);
    }
  };

  // Get valid next statuses based on the current ticket status
  const getAvailableStatuses = (status: TicketStatus): TicketStatus[] => {
    switch (status) {
      case "open":
        return ["open", "in_progress"];

      case "in_progress":
        return ["in_progress", "pending", "resolved"];

      case "pending":
        return ["pending", "in_progress", "resolved"];

      case "resolved":
        return ["resolved", "closed"];

      case "closed":
        return ["closed"];

      default:
        return [status];
    }
  };

  // Format status for display
  const formatStatus = (status: string) => {
    return status
      .replace("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // Status badge styling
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

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-white p-8 text-center">
        <p className="text-sm text-text-secondary">Loading ticket details...</p>
      </div>
    );
  }

  if (!ticket || error) {
    return (
      <div className="rounded-xl border border-border bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-primary">Ticket not found</h2>

        <p className="mt-2 text-sm text-text-secondary">
          {error || "This ticket doesn't exist or isn't assigned to you."}
        </p>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate("/agent/tickets")}
          className="mt-5"
        >
          Back to Assigned Tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Button
        variant="ghost"
        onClick={() => navigate("/agent/tickets")}
        className="w-fit"
        leftIcon={<ArrowLeft size={18} />}
      >
        Back to My Assigned Tickets
      </Button>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Main conversation area */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          {/* Ticket information */}
          <section className="flex flex-col gap-3 rounded-xl border border-border bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-secondary">
                #{ticket.id}
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(ticket.status)}`}
              >
                {formatStatus(ticket.status)}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-primary">
              {ticket.subject}
            </h1>

            <p className="text-sm leading-7 text-text-secondary">
              {ticket.description}
            </p>
          </section>

          {/* Conversation */}
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-primary">Conversation</h2>

            {messagesLoading ? (
              <div className="rounded-xl border border-border bg-white p-6 text-center">
                <p className="text-sm text-text-secondary">
                  Loading conversation...
                </p>
              </div>
            ) : messagesError && messages.length === 0 ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                <p className="text-sm text-red-600">{messagesError}</p>
              </div>
            ) : messages.length > 0 ? (
              messages.map((message) => {
                const senderName = message.user?.name ?? "Support Team";
                const isAgent =
                  message.user?.role === "agent" ||
                  message.user?.role === "admin";

                return (
                  <article
                    key={message.id}
                    className={`flex flex-col gap-2 rounded-xl border p-5 ${
                      isAgent
                        ? "border-secondary-container bg-primary-container"
                        : "border-border bg-white"
                    }`}
                  >
                    <header className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-primary">
                        {senderName}
                        {message.user_id === user?.id ? " (You)" : ""}
                      </span>

                      <time className="text-xs text-text-secondary">
                        {new Date(message.created_at).toLocaleString()}
                      </time>
                    </header>

                    <p className="text-sm leading-7 text-primary">
                      {message.body}
                    </p>
                  </article>
                );
              })
            ) : (
              <div className="rounded-xl border border-border bg-white p-6 text-center">
                <p className="text-sm text-text-secondary">No messages yet.</p>
              </div>
            )}
          </section>

          {/* Public reply */}
          <section className="rounded-xl border border-border bg-white p-5">
            {ticket.status === "closed" ? (
              <p className="rounded-lg bg-gray-50 p-4 text-sm text-text-secondary">
                This ticket is closed. You can no longer send replies.
              </p>
            ) : (
              <form onSubmit={handleSendMessage}>
                <label
                  htmlFor="agent-reply"
                  className="text-sm font-semibold text-primary"
                >
                  Public reply to {ticket.customer.name}
                </label>

                <textarea
                  id="agent-reply"
                  rows={4}
                  value={newMessage}
                  onChange={(event) => setNewMessage(event.target.value)}
                  placeholder={`Write your response to ${ticket.customer.name}...`}
                  className="mt-3 w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />

                {messagesError && (
                  <p className="mt-2 text-sm text-red-600">{messagesError}</p>
                )}

                <div className="mt-3 flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    leftIcon={<Send size={16} />}
                    loading={sendingMessage}
                    disabled={!newMessage.trim() || sendingMessage}
                  >
                    Send Reply
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* Right sidebar */}
        <aside className="flex flex-col gap-5">
          {/* Update Ticket */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold text-primary">
              Update Ticket
            </h2>

            <div className="mt-4">
              <label
                htmlFor="ticket-status"
                className="mb-2 block text-sm font-medium text-text-primary"
              >
                Ticket Status
              </label>

              <select
                id="ticket-status"
                value={selectedStatus}
                onChange={(event) =>
                  setSelectedStatus(event.target.value as TicketStatus)
                }
                disabled={savingStatus}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-secondary"
              >
                {getAvailableStatuses(ticket.status).map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>

            <Button
              variant="primary"
              size="md"
              loading={savingStatus}
              disabled={selectedStatus === ticket.status || savingStatus}
              onClick={handleStatusUpdate}
              className="mt-4 w-full"
            >
              Save Changes
            </Button>
          </section>

          {/* Customer Details */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-base font-semibold text-primary">
              Customer Details
            </h2>

            <div className="mt-4">
              <p className="text-sm font-semibold text-primary">
                {ticket.customer.name}
              </p>

              <p className="mt-1 text-sm text-text-secondary">
                @{ticket.customer.username}
              </p>
            </div>

            <div className="mt-4 border-t border-border pt-3">
              <p className="text-xs text-text-secondary">Created date</p>

              <p className="mt-1 text-sm font-medium text-primary">
                {new Date(ticket.created_at).toLocaleDateString()}
              </p>
            </div>
          </section>

          {/* Last Updated */}
          <section className="rounded-xl border border-border bg-white p-5">
            <div className="flex items-center gap-2 text-text-secondary">
              <Clock size={17} />
              <p className="text-sm">Last Updated</p>
            </div>

            <p className="mt-3 text-base font-semibold text-primary">
              {new Date(ticket.updated_at).toLocaleDateString()}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default AgentTicketDetailsPage;
