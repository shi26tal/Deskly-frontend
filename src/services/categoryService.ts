import api from "./api";

export interface Category {
  id: number;
  name: string;
}

export const getCategories = async (
  accessToken: string,
): Promise<Category[]> => {
  const response = await api.get<Category[]>("/categories", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};