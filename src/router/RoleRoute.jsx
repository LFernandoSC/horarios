// src/router/RoleRoute.jsx

/**
 * Guard por rol: permite acceso solo al rol indicado.
 * Redirige a la ruta de fallback si el rol no coincide.
 *
 * Uso:
 *   <RoleRoute allowedRoles={["ADMIN"]} fallback="/dashboard">
 *     <AdminDashboardPage />
 *   </RoleRoute>
 */
import { Navigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export function RoleRoute({ children, allowedRoles, fallback = "/" }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={fallback} replace />;
  }

  return children;
}