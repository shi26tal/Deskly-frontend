import api from "./api";

export interface Activity {
  id: string;
  type: "ticket_created" | "ticket_resolved" | "message";
  title: string;
  ticket_id: number;
  ticket_subject: string;
  description: string;
  created_at: string;
  sender_name?: string;
}

export const getActivities = async (
  accessToken: string,
): Promise<Activity[]> => {
  const response = await api.get<{ activities: Activity[] }>("/activities", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data.activities;
};