// src/pages/admin/AdminDashboardPage.jsx

import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getEmployees } from "../../services/userService.js";
import { getAllEmployeesTodayStatus } from "../../services/attendanceService.js";
import { formatTime } from "../../core/utils/dateUtils.js";

const STATUS_CONFIG = {
  IDLE:     { label: "Sin iniciar",     bg: "#f0f2f5", color: "#888",    dot: "#bbb"    },
  WORKING:  { label: "Trabajando",      bg: "#eafaf1", color: "#27ae60", dot: "#27ae60" },
  ON_LUNCH: { label: "En almuerzo",     bg: "#fef9e7", color: "#f39c12", dot: "#f39c12" },
  BACK:     { label: "De vuelta",       bg: "#eaf4fb", color: "#2980b9", dot: "#2980b9" },
  DONE:     { label: "Jornada cerrada", bg: "#f9ebea", color: "#e94560", dot: "#e94560" },
};

const FILTERS = [
  { key: "ALL",      label: "Todos"        },
  { key: "WORKING",  label: "Trabajando"   },
  { key: "ON_LUNCH", label: "En almuerzo"  },
  { key: "IDLE",     label: "Sin iniciar"  },
  { key: "DONE",     label: "Finalizados"  },
];

// Cronómetro compacto en tiempo real por empleado
function LiveTimer({ timestamp }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    if (!timestamp) return;
    const tick = () => {
      const diff = Math.floor((Date.now() - new Date(timestamp)) / 1000);
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      const s = String(diff % 60).padStart(2, "0");
      setElapsed(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [timestamp]);

  if (!timestamp) return null;
  return <span style={st.timer}>{elapsed}</span>;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [rows,      setRows]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState("ALL");
  const [search,    setSearch]    = useState("");
  const [lastSync,  setLastSync]  = useState(null);

  const load = useCallback(async () => {
    try {
      const employees = await getEmployees();
      const statuses  = await getAllEmployeesTodayStatus(employees);
      setRows(statuses);
      setLastSync(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial + refresco automático cada 30 segundos
  useEffect(() => {
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [load]);

  // Filtrado y búsqueda
  const visible = rows.filter((r) => {
    const matchFilter = filter === "ALL" || r.status === filter;
    const matchSearch = r.user.name.toLowerCase().includes(search.toLowerCase()) ||
                        r.user.department.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  // Contadores por estado para los badges del header
  const counts = rows.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={st.page}>
      {/* Header */}
      <div style={st.header}>
        <div>
          <h1 style={st.title}>Dashboard Global</h1>
          <p style={st.sub}>
            {lastSync
              ? `Última actualización: ${lastSync.toLocaleTimeString("es-PE")}`
              : "Cargando..."}
          </p>
        </div>
        <button onClick={load} style={st.refreshBtn} title="Actualizar ahora">
          🔄 Actualizar
        </button>
      </div>

      {/* KPI Cards */}
      <div style={st.kpiRow}>
        {[
          { label: "Total empleados", value: rows.length,               color: "#1a1a2e" },
          { label: "Trabajando",      value: counts.WORKING  || 0,      color: "#27ae60" },
          { label: "En almuerzo",     value: counts.ON_LUNCH || 0,      color: "#f39c12" },
          { label: "Finalizados",     value: counts.DONE     || 0,      color: "#e94560" },
        ].map((kpi) => (
          <div key={kpi.label} style={st.kpiCard}>
            <div style={{ ...st.kpiValue, color: kpi.color }}>{kpi.value}</div>
            <div style={st.kpiLabel}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Controles: búsqueda + filtros */}
      <div style={st.controls}>
        <input
          type="text"
          placeholder="🔍  Buscar empleado o área..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={st.searchInput}
        />
        <div style={st.filterRow}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                ...st.filterBtn,
                background:  filter === f.key ? "#1a1a2e" : "#fff",
                color:       filter === f.key ? "#fff"    : "#555",
                borderColor: filter === f.key ? "#1a1a2e" : "#e0e0e0",
              }}
            >
              {f.label}
              {f.key !== "ALL" && counts[f.key]
                ? ` (${counts[f.key]})`
                : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de empleados */}
      {loading ? (
        <div style={st.centered}><div style={st.spinner} /></div>
      ) : visible.length === 0 ? (
        <div style={st.empty}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>🔍</div>
          No hay empleados con ese criterio
        </div>
      ) : (
        <div style={st.tableWrap}>
          <table style={st.table}>
            <thead>
              <tr>
                {["Empleado", "Área", "Estado", "Último registro", "Hora", ""].map((h) => (
                  <th key={h} style={st.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(({ user, status, lastEvent }) => {
                const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.IDLE;
                const isActive = status === "WORKING" || status === "BACK";

                return (
                  <tr
                    key={user.id}
                    style={st.tr}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#f8f9fa"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "#fff"}
                  >
                    {/* Empleado */}
                    <td style={st.td}>
                      <div style={st.employeeCell}>
                        <div style={st.avatar}>{user.avatarInitials}</div>
                        <div>
                          <div style={st.empName}>{user.name}</div>
                          <div style={st.empPosition}>{user.position}</div>
                        </div>
                      </div>
                    </td>

                    {/* Área */}
                    <td style={st.td}>
                      <span style={st.deptBadge}>{user.department}</span>
                    </td>

                    {/* Estado */}
                    <td style={st.td}>
                      <div style={st.statusCell}>
                        <span style={{ ...st.dot, background: cfg.dot }} />
                        <span style={{ ...st.statusLabel, color: cfg.color }}>
                          {cfg.label}
                        </span>
                      </div>
                    </td>

                    {/* Último registro */}
                    <td style={st.td}>
                      <span style={st.lastEvt}>
                        {lastEvent
                          ? { PUNCH_IN: "Entrada", LUNCH_OUT: "Salió almuerzo",
                              LUNCH_IN: "Volvió almuerzo", PUNCH_OUT: "Salida" }[lastEvent.type]
                          : "—"}
                      </span>
                    </td>

                    {/* Hora + cronómetro */}
                    <td style={st.td}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={st.timeVal}>
                          {lastEvent ? formatTime(lastEvent.timestamp) : "—"}
                        </span>
                        {isActive && (
                          <LiveTimer timestamp={lastEvent?.timestamp} />
                        )}
                      </div>
                    </td>

                    {/* Acción */}
                    <td style={st.td}>
                      <button
                        onClick={() => navigate(`/admin/employee/${user.id}`)}
                        style={st.viewBtn}
                      >
                        Ver perfil →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────
const st = {
  page: {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    minHeight: "100%",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: { margin: 0, fontSize: "1.6rem", fontWeight: 800, color: "#1a1a2e" },
  sub:   { margin: "4px 0 0", fontSize: "0.8rem", color: "#aaa" },
  refreshBtn: {
    background: "#fff",
    border: "1.5px solid #e0e0e0",
    borderRadius: "8px",
    padding: "8px 16px",
    cursor: "pointer",
    fontSize: "0.82rem",
    color: "#555",
    fontWeight: 600,
  },
  kpiRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "16px",
  },
  kpiCard: {
    background: "#fff",
    borderRadius: "14px",
    padding: "20px 24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  kpiValue: {
    fontSize: "2rem",
    fontWeight: 800,
    fontFamily: "monospace",
  },
  kpiLabel: {
    fontSize: "0.75rem",
    color: "#888",
    marginTop: "4px",
    textTransform: "uppercase",
    letterSpacing: "0.3px",
  },
  controls: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  searchInput: {
    padding: "10px 16px",
    border: "1.5px solid #e0e0e0",
    borderRadius: "10px",
    fontSize: "0.9rem",
    outline: "none",
    background: "#fff",
    maxWidth: "360px",
  },
  filterRow: { display: "flex", gap: "8px", flexWrap: "wrap" },
  filterBtn: {
    padding: "6px 14px",
    border: "1.5px solid",
    borderRadius: "20px",
    fontSize: "0.78rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s",
  },
  tableWrap: {
    background: "#fff",
    borderRadius: "16px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    overflow: "hidden",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    background: "#f8f9fa",
    borderBottom: "1px solid #eee",
  },
  tr: {
    borderBottom: "1px solid #f0f0f0",
    transition: "background 0.1s",
    background: "#fff",
  },
  td: {
    padding: "14px 16px",
    verticalAlign: "middle",
  },
  employeeCell: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  avatar: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #1a1a2e, #e94560)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.75rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  empName:     { fontSize: "0.875rem", fontWeight: 600, color: "#1a1a2e" },
  empPosition: { fontSize: "0.75rem",  color: "#aaa",  marginTop: "2px"  },
  deptBadge: {
    background: "#f0f2f5",
    color: "#555",
    padding: "3px 10px",
    borderRadius: "10px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  statusCell: { display: "flex", alignItems: "center", gap: "8px" },
  dot: {
    width: "8px", height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  statusLabel: { fontSize: "0.82rem", fontWeight: 600 },
  lastEvt:     { fontSize: "0.82rem", color: "#555"  },
  timeVal:     { fontSize: "0.82rem", fontFamily: "monospace", color: "#1a1a2e", fontWeight: 600 },
  timer:       { fontSize: "0.72rem", fontFamily: "monospace", color: "#e94560" },
  viewBtn: {
    background: "transparent",
    border: "1.5px solid #e0e0e0",
    borderRadius: "8px",
    padding: "6px 12px",
    cursor: "pointer",
    fontSize: "0.78rem",
    color: "#555",
    fontWeight: 600,
    whiteSpace: "nowrap",
    transition: "all 0.15s",
  },
  centered: {
    display: "flex", justifyContent: "center",
    alignItems: "center", padding: "60px",
  },
  spinner: {
    width: "36px", height: "36px",
    border: "3px solid rgba(233,69,96,0.2)",
    borderTopColor: "#e94560",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  empty: {
    textAlign: "center", color: "#aaa",
    padding: "60px 20px", fontSize: "0.9rem",
  },
};