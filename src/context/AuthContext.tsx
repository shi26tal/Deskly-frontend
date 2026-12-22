import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  login as loginRequest,
  refresh as refreshRequest,
  logout as logoutRequest,
  type AuthUser,
  type LoginCredentials,
} from "../services/authService";

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session when the application starts.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await refreshRequest();

        setUser(response.user);
        setAccessToken(response.access_token);
      } catch {
        setUser(null);
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login a user.
  const login = async (credentials: LoginCredentials): Promise<AuthUser> => {
    const response = await loginRequest(credentials);

    setUser(response.user);
    setAccessToken(response.access_token);

    return response.user;
  };

  const logout = async (): Promise<void> => {
    if (!accessToken) {
      setUser(null);
      setAccessToken(null);
      return;
    }

    await logoutRequest(accessToken);

    setUser(null);
    setAccessToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to access authentication context.
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
