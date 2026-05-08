// src/store/AuthContext.jsx

import { createContext, useContext, useEffect, useState } from "react";
import { login, logout, getCurrentSession } from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true); // Rehidratando sesión

  // Al montar: intenta recuperar sesión previa
  useEffect(() => {
    getCurrentSession()
      .then((session) => {
        if (session) {
          setUser(session.user);
          setToken(session.token);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = async (email, password) => {
    const session = await login(email, password); // puede lanzar Error
    setUser(session.user);
    setToken(session.token);
    return session;
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "ADMIN",
    login: handleLogin,
    logout: handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook de consumo */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}