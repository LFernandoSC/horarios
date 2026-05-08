// src/layouts/EmployeeLayout.jsx

import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export default function EmployeeLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header móvil */}
      <header style={{
        background: "#1a1a2e",
        color: "#fff",
        padding: "12px 20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <span style={{ fontWeight: 700, fontSize: "1rem" }}>
          👋 {user?.name?.split(" ")[0]}
        </span>
        <button
          onClick={handleLogout}
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.3)",
            color: "#fff",
            borderRadius: "6px",
            padding: "4px 12px",
            cursor: "pointer",
            fontSize: "0.8rem",
          }}
        >
          Salir
        </button>
      </header>

      {/* Contenido de la página */}
      <main style={{ flex: 1, padding: "0" }}>
        <Outlet />
      </main>

      {/* Nav inferior móvil */}
      <nav style={{
        background: "#1a1a2e",
        display: "flex",
        justifyContent: "space-around",
        padding: "10px 0",
        borderTop: "1px solid rgba(255,255,255,0.1)",
      }}>
        <NavLink
          to="/marker"
          style={({ isActive }) => ({
            color: isActive ? "#e94560" : "rgba(255,255,255,0.6)",
            textDecoration: "none",
            fontSize: "0.75rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "2px",
          })}
        >
          <span style={{ fontSize: "1.4rem" }}>🕐</span>
          Marcar
        </NavLink>
        <NavLink
          to="/dashboard"
          style={({ isActive }) => ({
            color: isActive ? "#e94560" : "rgba(255,255,255,0.6)",
            textDecoration: "none",
            fontSize: "0.75rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "2px",
          })}
        >
          <span style={{ fontSize: "1.4rem" }}>📊</span>
          Mi historial
        </NavLink>
      </nav>
    </div>
  );
}