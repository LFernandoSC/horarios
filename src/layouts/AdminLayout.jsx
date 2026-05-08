// src/layouts/AdminLayout.jsx

import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      {/* Sidebar desktop */}
      <aside style={{
        width: "240px",
        background: "#1a1a2e",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        flexShrink: 0,
      }}>
        {/* Logo / Brand */}
        <div style={{ padding: "0 24px 24px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#e94560" }}>
            ⏱ AttendOS
          </div>
          <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", marginTop: "4px" }}>
            Panel Administrador
          </div>
        </div>

        {/* Info usuario */}
        <div style={{ padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{user?.name}</div>
          <div style={{ fontSize: "0.75rem", color: "#e94560", marginTop: "2px" }}>
            {user?.position}
          </div>
        </div>

        {/* Navegación */}
        <nav style={{ flex: 1, padding: "16px 0" }}>
          {[
            { to: "/admin",           label: "Dashboard Global",  icon: "🏠" },
            { to: "/admin/marker",    label: "Mi Marcador",       icon: "🕐" },
            { to: "/admin/dashboard", label: "Mi Historial",      icon: "📊" },
            { to: "/admin/export",    label: "Exportar Reportes", icon: "📥" },
          ].map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 24px",
                color: isActive ? "#e94560" : "rgba(255,255,255,0.7)",
                background: isActive ? "rgba(233,69,96,0.1)" : "transparent",
                textDecoration: "none",
                fontSize: "0.875rem",
                borderLeft: isActive ? "3px solid #e94560" : "3px solid transparent",
                transition: "all 0.15s",
              })}
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              background: "rgba(233,69,96,0.15)",
              border: "1px solid rgba(233,69,96,0.3)",
              color: "#e94560",
              borderRadius: "8px",
              padding: "8px",
              cursor: "pointer",
              fontSize: "0.875rem",
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Área de contenido */}
      <main style={{ flex: 1, background: "#f0f2f5", overflow: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}