export interface TicketMessage {
  id: number;
  ticketId: string;
  sender: string;
  role: "customer" | "agent";
  message: string;
  createdAt: string;
}

export const mockMessages: TicketMessage[] = [
  {
    id: 1,
    ticketId: "DSK-1042",
    sender: "You",
    role: "customer",
    message:
      "Attached HAR trace shows the session cookie is dropped right after the POST to /saml/consume. Let me know if you need our Okta metadata XML.",
    createdAt: "Dec 19 · 08:52 AM",
  },
  {
    id: 2,
    ticketId: "DSK-1042",
    sender: "Maya Lin",
    role: "agent",
    message:
      "Thank you for sharing the HAR trace. We reproduced this issue on Safari 18.1. Our platform team is working on a fix, and I'll update you as soon as it is available.",
    createdAt: "Dec 19 · 09:42 AM",
  },
];