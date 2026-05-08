// src/router/ProtectedRoute.jsx

/**
 * Guard genérico: bloquea acceso si no hay sesión activa.
 * Redirige a /login preservando la ruta original (returnTo).
 */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />; // evita flash de redirección

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}