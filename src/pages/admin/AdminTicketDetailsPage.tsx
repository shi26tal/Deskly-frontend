import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import {
  getTickets,
  type Ticket as TicketType,
} from "../../services/ticketService";
import { getMessages, type TicketMessage } from "../../services/messageService";

const AdminTicketDetailsPage = () => {
  const navigate = useNavigate();
  const { ticketId } = useParams();
  const { accessToken } = useAuth();

  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<TicketMessage[]>([]);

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

        const ticketMessages = await getMessages(
          selectedTicket.id,
          accessToken,
        );

        if (!ignore) {
          setTicket(selectedTicket);
          setMessages(ticketMessages);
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

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        onClick={() => navigate("/admin/tickets")}
        className="w-fit"
        leftIcon={<ArrowLeft size={18} />}
      >
        Back to All Tickets
      </Button>

      {loading ? (
        <p className="text-sm text-text-secondary">Loading ticket details...</p>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      ) : ticket ? (
        <div className="space-y-6">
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
              </div>

              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                {ticket.status.replace("_", " ")}
              </span>
            </div>

            <div className="mt-4 border-t border-gray-100 pt-4">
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
                  const isCustomer = message.user?.role === "customer";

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
        </div>
      ) : null}
    </div>
  );
};

export default AdminTicketDetailsPage;
