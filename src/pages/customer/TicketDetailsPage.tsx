import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Send } from "lucide-react";

import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import { getTickets } from "../../services/ticketService";
import type { Ticket } from "../../services/ticketService";
import { getMessages, createMessage } from "../../services/messageService";
import type { TicketMessage } from "../../services/messageService";

const TicketDetailsPage = () => {
  const { ticketId } = useParams();
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();

  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState("");

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTicket = async () => {
      if (!accessToken || !ticketId) return;

      try {
        setLoading(true);
        setError("");

        const data = await getTickets(accessToken);

        const selectedTicket = data.find(
          (item) => item.id === Number(ticketId),
        );

        setTicket(selectedTicket ?? null);
      } catch (error) {
        console.error("Failed to fetch ticket:", error);
        setError("Unable to load ticket details.");
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [accessToken, ticketId]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!accessToken || !ticketId) return;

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

    fetchMessages();
  }, [accessToken, ticketId]);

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
          The ticket you're looking for doesn't exist.
        </p>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate("/customer/tickets")}
          className="mt-5"
          leftIcon={<ArrowLeft size={16} />}
        >
          Back to My Tickets
        </Button>
      </div>
    );
  }

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedMessage = newMessage.trim();

    if (!trimmedMessage || !accessToken || !ticket) return;

    try {
      const createdMessage = await createMessage(
        ticket.id,
        trimmedMessage,
        accessToken,
      );

      // Add the logged-in user's details because the create API
      // currently returns the message without its associated user.
      const messageWithUser: TicketMessage = {
        ...createdMessage,
        user: {
          id: user?.id ?? createdMessage.user_id,
          name: user?.name ?? "You",
          username: user?.username ?? "",
          role: user?.role ?? "customer",
        },
      };

      setMessages((previousMessages) => [...previousMessages, messageWithUser]);

      setNewMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
      setMessagesError("Unable to send your message. Please try again.");
    }
  };

  const isTicketClosed = ticket.status === "closed";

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

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
      {/* Main conversation area */}
      <div className="flex flex-col gap-5 lg:col-span-2">
        {/* Main ticket information */}
        <section className="rounded-xl border border-border bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-secondary">
                #{ticket.id}
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(ticket.status)}`}
              >
                {ticket.status
                  .replace("_", " ")
                  .replace(/\b\w/g, (char) => char.toUpperCase())}
              </span>
            </div>

            <span className="text-sm text-text-secondary">
              Created {new Date(ticket.created_at).toLocaleDateString()}
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold text-primary">
            {ticket.subject}
          </h1>

          <p className="mt-3 text-sm leading-7 text-text-secondary">
            {ticket.description}
          </p>
        </section>

        {/* Conversation history */}
        <section
          aria-label="Conversation history"
          className="flex flex-col gap-4"
        >
          <h2 className="text-lg font-semibold text-primary">Conversation</h2>

          {messagesLoading ? (
            <div className="rounded-xl border border-border bg-white p-6 text-center">
              <p className="text-sm text-text-secondary">
                Loading conversation...
              </p>
            </div>
          ) : messagesError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-sm text-red-600">{messagesError}</p>
            </div>
          ) : messages.length > 0 ? (
            messages.map((message) => {
              const senderName = message.user?.name ?? "Support Team";
              const senderRole = message.user?.role?.toLowerCase();

              const isAgent = senderRole === "agent" || senderRole === "admin";

              const initials = senderName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .toUpperCase();

              return (
                <article
                  key={message.id}
                  className={`flex flex-col gap-3 rounded-xl border p-5 ${
                    isAgent
                      ? "border-secondary-container bg-primary-container"
                      : "border-border bg-white"
                  }`}
                >
                  <header className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                          isAgent
                            ? "bg-primary text-accent"
                            : "bg-gray-100 text-primary"
                        }`}
                      >
                        {initials}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-primary">
                          {senderName}
                        </p>

                        {isAgent && (
                          <span className="text-xs text-text-secondary">
                            Support Team
                          </span>
                        )}
                      </div>
                    </div>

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
              <p className="text-sm text-text-secondary">
                No messages yet for this ticket.
              </p>
            </div>
          )}
        </section>

        {/* Reply composer */}
        <section className="rounded-xl border border-border bg-white p-5">
          {isTicketClosed ? (
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-semibold text-text-primary">
                This ticket is closed.
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                You can no longer send messages in this conversation.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSendMessage}>
              <label
                htmlFor="reply-message"
                className="text-sm font-semibold text-primary"
              >
                Reply to {ticket.assigned_to?.name ?? "Support Team"}
              </label>

              <textarea
                id="reply-message"
                rows={4}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write a message to the support team..."
                className="mt-3 w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-text-secondary">
                  Replies notify your assigned agent immediately.
                </p>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  leftIcon={<Send size={16} />}
                  disabled={!newMessage.trim()}
                >
                  Send Message
                </Button>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Right sidebar */}
      <aside className="flex flex-col gap-5">
        {/* Ticket details */}
        <section className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold text-primary">
            Ticket Details
          </h2>

          <div className="mt-4 flex flex-col gap-4 text-sm">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <span className="text-text-secondary">Category</span>
              <span className="text-right font-semibold text-primary">
                {ticket.category?.name ?? "Uncategorized"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <span className="text-text-secondary">Assigned Agent</span>
              <span className="text-right font-semibold text-primary">
                {ticket.assigned_to?.name ?? "Unassigned"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-text-secondary">Created Date</span>
              <span className="text-right text-primary">
                {new Date(ticket.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </section>

        {/* Status history placeholder */}
        <section className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-base font-semibold text-primary">
            Status History
          </h2>

          <p className="mt-3 text-sm text-text-secondary">
            Status updates will appear here.
          </p>
        </section>

        {/* Last updated */}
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
  );
};

export default TicketDetailsPage;
