import api from "./api";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: "customer" | "agent" | "admin";
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember_me: boolean;
}

export interface AuthResponse {
  message: string;
  access_token: string;
  user: AuthUser;
}

export interface RegisterCredentials {
  name: string;
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export const login = async (
  credentials: LoginCredentials,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/login", credentials);

  return response.data;
};

export const register = async (credentials: RegisterCredentials) => {
  const response = await api.post("/register", {
    user: credentials,
  });

  return response.data;
};

// React StrictMode. In development, React runs effects twice to help detect problems.
// Your refresh endpoint rotates the refresh token every time it succeeds. If two requests use the same refresh cookie simultaneously, the second request could trigger your reuse-detection logic and revoke the entire token family
// export const refresh = async (): Promise<AuthResponse> => {
//   const response = await api.post<AuthResponse>("/refresh");
//   return response.data;
// };

let refreshPromise: Promise<AuthResponse> | null = null;

export const refresh = (): Promise<AuthResponse> => {
  if (!refreshPromise) {
    refreshPromise = api
      .post<AuthResponse>("/refresh")
      .then((response) => response.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

export const logout = async (
  accessToken: string,
): Promise<{ message: string }> => {
  const response = await api.delete("/logout", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};
