import api from "./api";

export interface TicketMessage {
  id: number;
  ticket_id: number;
  user_id: string;
  body: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    name: string;
    username: string;
    role: string;
  };
}

interface MessagesResponse {
  messages: TicketMessage[];
}

interface CreateMessageResponse {
  message: TicketMessage;
}

export const getMessages = async (
  ticketId: number,
  accessToken: string,
): Promise<TicketMessage[]> => {
  const response = await api.get<MessagesResponse>(
    `/tickets/${ticketId}/messages`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  return response.data.messages;
};

export const createMessage = async (
  ticketId: number,
  body: string,
  accessToken: string,
): Promise<TicketMessage> => {
  const response = await api.post<CreateMessageResponse>(
    `/tickets/${ticketId}/messages`,
    { body },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  return response.data.message;
};