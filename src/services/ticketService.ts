
import api from "./api";

export interface Ticket {
  id: number;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "pending" | "resolved" | "closed";
  customer_id: string;
  assigned_to_id: string | null;
  category_id: number;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;

  category: {
    id: number;
    name: string;
  };

  assigned_to?: {
    id: string;
    name: string;
    username: string;
  } | null;
}

export const getTickets = async (
  accessToken: string,
): Promise<Ticket[]> => {
  const response = await api.get<Ticket[]>("/tickets", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};
