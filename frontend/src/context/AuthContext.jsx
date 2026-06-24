import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("luxspace_user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("luxspace_token");
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem("luxspace_user", JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem("luxspace_token");
        localStorage.removeItem("luxspace_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = ({ token, user: sessionUser }) => {
    localStorage.setItem("luxspace_token", token);
    localStorage.setItem("luxspace_user", JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const login = async ({ email, password, adminMode }) => {
    const endpoint = adminMode ? "/auth/admin-login" : "/auth/login";
    const { data } = await api.post(endpoint, { email, password });
    persistSession(data);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    persistSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("luxspace_token");
    localStorage.removeItem("luxspace_user");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
};
