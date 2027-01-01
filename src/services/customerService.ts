import api from "./api";

export interface Customer {
  id: string;
  name: string;
  username: string;
  email: string;
  role: "customer";
  is_active: boolean;
}

export const getCustomers = async (
  accessToken: string,
): Promise<Customer[]> => {
  const response = await api.get<Customer[]>("/customers", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};