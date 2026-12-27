export interface Ticket {
  id: string;
  subject: string;
  category: string;
  status: string;
  assignedAgent: string;
  updated: string;
  createdAt: string;
  description: string;
}

export const mockTickets: Ticket[] = [
  {
    id: "DSK-1042",
    subject: "SSO login loop on Safari 18",
    category: "Authentication",
    status: "In Progress",
    assignedAgent: "Maya Lin",
    updated: "14m ago",
    createdAt: "December 19, 2026",
  description:
    "When our team members sign in via Okta SAML on Safari 18.1, the callback redirects back to /auth/sso in an infinite loop. Chrome and Firefox authenticate normally.",
  },
  {
    id: "DSK-1039",
    subject: "Invoice PDF missing VAT registration number",
    category: "Billing & Invoices",
    status: "Open",
    assignedAgent: "Maya Lin",
    updated: "2h ago",
    createdAt: "December 20, 2026",
  description:
    "When our team members sign in via Okta SAML on Safari 18.1,  Chrome and Firefox authenticate normally.",
  },
  {
    id: "DSK-1031",
    subject: "Add two-factor recovery codes",
    category: "Security",
    status: "Resolved",
    assignedAgent: "Unassigned",
    updated: "Yesterday",
    createdAt: "December 21, 2026",
  description:
    "When our team members sign in via Okta SAML on Safari 18.1, the callback redirects back to /auth/sso in an infinite loop.",
  },
  {
    id: "DSK-1028",
    subject: "Unable to update account information",
    category: "Account Management",
    status: "Open",
    assignedAgent: "Unassigned",
    updated: "2 days ago",
    createdAt: "December 22, 2026",
  description:
    "When our team members sign in via Okta SAML the callback redirects back to /auth/sso in an infinite loop. Chrome and Firefox authenticate normally.",
  },
  {
    id: "DSK-1021",
    subject: "Email notifications not working",
    category: "Technical Support",
    status: "Resolved",
    assignedAgent: "John Smith",
    updated: "4 days ago",
    createdAt: "December 23, 2026",
  description:
    "the callback redirects back to /auth/sso in an infinite loop. Chrome and Firefox authenticate normally.",
  },
];