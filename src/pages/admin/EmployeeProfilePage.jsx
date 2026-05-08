// src/pages/admin/EmployeeProfilePage.jsx

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserById } from "../../services/userService.js";
import { getEventsByUserAndRange } from "../../services/attendanceService.js";
import { formatTime, formatDate, minutesToDisplay } from "../../core/utils/dateUtils.js";
import { PUNCH_LABELS } from "../../core/constants/attendanceTypes.js";

function calcDayMinutes(events) {
  const times = {};
  events.forEach((e) => { times[e.type] = e.timestamp; });
  let total = 0;
  if (times.PUNCH_IN && times.LUNCH_OUT)
    total += (new Date(times.LUNCH_OUT) - new Date(times.PUNCH_IN)) / 60000;
  else if (times.PUNCH_IN && times.PUNCH_OUT && !times.LUNCH_OUT)
    total += (new Date(times.PUNCH_OUT) - new Date(times.PUNCH_IN)) / 60000;
  if (times.LUNCH_IN && times.PUNCH_OUT)
    total += (new Date(times.PUNCH_OUT) - new Date(times.LUNCH_IN)) / 60000;
  return Math.round(total);
}

function groupByDate(events) {
  const map = {};
  events.forEach((e) => {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e);
  });
  return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
}

function getDateRange(filter) {
  const now   = new Date();
  const today = now.toISOString().slice(0, 10);
  if (filter === "day")   return { from: today, to: today };
  if (filter === "week")  {
    const d = new Date(now); d.setDate(d.getDate() - 6);
    return { from: d.toISOString().slice(0, 10), to: today };
  }
  if (filter === "month") {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: d.toISOString().slice(0, 10), to: today };
  }
  return { from: today, to: today };
}

const FILTERS = [
  { key: "day",   label: "Hoy"         },
  { key: "week",  label: "Esta semana" },
  { key: "month", label: "Este mes"    },
];

export default function EmployeeProfilePage() {
  const { userId }  = useParams();
  const navigate    = useNavigate();

  const [user,    setUser]    = useState(null);
  const [events,  setEvents]  = useState([]);
  const [filter,  setFilter]  = useState("week");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserById(userId).then(setUser);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    const { from, to } = getDateRange(filter);
    getEventsByUserAndRange(userId, from, to)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, [filter, userId]);

  const grouped      = groupByDate(events);
  const totalMinutes = grouped.reduce((acc, [, evts]) => acc + calcDayMinutes(evts), 0);
  const totalDays    = grouped.filter(([, evts]) => calcDayMinutes(evts) > 0).length;
  const avgMinutes   = totalDays > 0 ? Math.round(totalMinutes / totalDays) : 0;

  if (!user) return <div style={sp.centered}><div style={sp.spinner} /></div>;

  return (
    <div style={sp.page}>
      {/* Botón volver */}
      <button onClick={() => navigate("/admin")} style={sp.backBtn}>
        ← Volver al dashboard
      </button>

      {/* Card de perfil */}
      <div style={sp.profileCard}>
        <div style={sp.avatarLg}>{user.avatarInitials}</div>
        <div style={sp.profileInfo}>
          <h2 style={sp.profileName}>{user.name}</h2>
          <div style={sp.profileMeta}>
            <span style={sp.metaTag}>{user.position}</span>
            <span style={sp.metaTag}>{user.department}</span>
            <span style={{ ...sp.metaTag, color: "#27ae60" }}>
              {user.isActive ? "Activo" : "Inactivo"}
            </span>
          </div>
          <div style={sp.profileEmail}>{user.email}</div>
        </div>

        {/* Botón exportar */}
        <button
          onClick={() => navigate(`/admin/export?userId=${user.id}`)}
          style={sp.exportBtn}
        >
          📥 Exportar reporte
        </button>
      </div>

      {/* Filtros */}
      <div style={sp.filterRow}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              ...sp.filterBtn,
              background:  filter === f.key ? "#1a1a2e" : "#fff",
              color:       filter === f.key ? "#fff"    : "#555",
              borderColor: filter === f.key ? "#1a1a2e" : "#e0e0e0",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* KPIs del empleado */}
      <div style={sp.kpiRow}>
        {[
          { label: "Total trabajado",   value: minutesToDisplay(totalMinutes) },
          { label: "Días registrados",  value: totalDays                      },
          { label: "Promedio diario",   value: minutesToDisplay(avgMinutes)   },
        ].map((k) => (
          <div key={k.label} style={sp.kpiCard}>
            <div style={sp.kpiValue}>{k.value}</div>
            <div style={sp.kpiLabel}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Historial detallado */}
      {loading ? (
        <div style={sp.centered}><div style={sp.spinner} /></div>
      ) : grouped.length === 0 ? (
        <div style={sp.empty}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>📭</div>
          Sin registros en este período
        </div>
      ) : (
        <div style={sp.dayList}>
          {grouped.map(([date, dayEvents]) => {
            const mins   = calcDayMinutes(dayEvents);
            const isDone = dayEvents.some((e) => e.type === "PUNCH_OUT");
            return (
              <div key={date} style={sp.dayCard}>
                <div style={sp.dayHeader}>
                  <span style={sp.dayDate}>
                    {formatDate(date + "T12:00:00")}
                  </span>
                  <span style={{
                    ...sp.dayBadge,
                    background: isDone ? "#eafaf1" : "#fef9e7",
                    color:      isDone ? "#27ae60" : "#f39c12",
                  }}>
                    {isDone ? minutesToDisplay(mins) : "En curso"}
                  </span>
                </div>
                <div style={sp.eventGrid}>
                  {dayEvents.map((evt) => (
                    <div key={evt.id} style={sp.eventRow}>
                      <span style={sp.evtDot} />
                      <span style={sp.evtType}>{PUNCH_LABELS[evt.type]}</span>
                      <span style={sp.evtTime}>{formatTime(evt.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const sp = {
  page: {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    maxWidth: "860px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#e94560",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    padding: "0",
    alignSelf: "flex-start",
  },
  profileCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "28px",
    display: "flex",
    alignItems: "center",
    gap: "20px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    flexWrap: "wrap",
  },
  avatarLg: {
    width: "64px", height: "64px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #1a1a2e, #e94560)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.2rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  profileInfo:  { flex: 1 },
  profileName:  { margin: "0 0 8px", fontSize: "1.3rem", fontWeight: 800, color: "#1a1a2e" },
  profileMeta:  { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "6px" },
  metaTag: {
    background: "#f0f2f5",
    color: "#555",
    padding: "3px 10px",
    borderRadius: "10px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  profileEmail: { fontSize: "0.8rem", color: "#aaa" },
  exportBtn: {
    background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 20px",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  filterRow: { display: "flex", gap: "8px" },
  filterBtn: {
    padding: "7px 16px",
    border: "1.5px solid",
    borderRadius: "20px",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  kpiRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  },
  kpiCard: {
    background: "#fff",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    textAlign: "center",
  },
  kpiValue: {
    fontSize: "1.6rem", fontWeight: 800,
    color: "#e94560", fontFamily: "monospace",
  },
  kpiLabel: {
    fontSize: "0.72rem", color: "#888",
    marginTop: "4px", textTransform: "uppercase", letterSpacing: "0.3px",
  },
  dayList: { display: "flex", flexDirection: "column", gap: "12px" },
  dayCard: {
    background: "#fff",
    borderRadius: "14px",
    padding: "18px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  dayHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: "12px",
  },
  dayDate: {
    fontSize: "0.85rem", fontWeight: 600,
    color: "#1a1a2e", textTransform: "capitalize",
  },
  dayBadge: {
    fontSize: "0.75rem", fontWeight: 700,
    padding: "3px 10px", borderRadius: "12px",
  },
  eventGrid: { display: "flex", flexDirection: "column", gap: "8px" },
  eventRow:  { display: "flex", alignItems: "center", gap: "10px" },
  evtDot: {
    width: "7px", height: "7px",
    borderRadius: "50%", background: "#e94560", flexShrink: 0,
  },
  evtType: { fontSize: "0.82rem", color: "#555", flex: 1 },
  evtTime: { fontSize: "0.8rem",  color: "#888", fontFamily: "monospace" },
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
    padding: "40px", fontSize: "0.9rem",
  },
};