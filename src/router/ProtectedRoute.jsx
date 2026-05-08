// src/router/ProtectedRoute.jsx

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // ← Reemplaza el FullScreenSpinner por esto
  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "#1a1a2e",
        color: "#e94560",
        fontSize: "1.5rem",
        gap: "12px",
      }}>
        <span style={{
          display: "inline-block",
          width: "28px",
          height: "28px",
          border: "3px solid rgba(233,69,96,0.3)",
          borderTopColor: "#e94560",
          borderRadius: "50%",
          animation: "spin 0.7s linear infinite",
        }} />
        Cargando...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}