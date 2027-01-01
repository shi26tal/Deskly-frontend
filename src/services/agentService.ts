
import api from "./api";

export interface Agent {
  id: string;
  name: string;
  username: string;
  email: string;
  role: "agent";
  is_active: boolean;
  categories: {
    id: number;
    name: string;
  }[];
}

export const getAgents = async (
  accessToken: string,
): Promise<Agent[]> => {
  const response = await api.get<Agent[]>("/agents", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};
