// src/pages/employee/MyDashboardPage.jsx

import { useState, useEffect } from "react";
import { useAuth } from "../../store/AuthContext.jsx";
import { getEventsByUserAndRange } from "../../services/attendanceService.js";
import { formatTime, formatDate, minutesToDisplay } from "../../core/utils/dateUtils.js";
import { PUNCH_LABELS } from "../../core/constants/attendanceTypes.js";

// Calcula minutos trabajados netos en un día
function calcDayMinutes(events) {
  const times = {};
  events.forEach((e) => { times[e.type] = e.timestamp; });

  let total = 0;

  if (times.PUNCH_IN && times.LUNCH_OUT) {
    total += (new Date(times.LUNCH_OUT) - new Date(times.PUNCH_IN)) / 60000;
  } else if (times.PUNCH_IN && times.PUNCH_OUT && !times.LUNCH_OUT) {
    total += (new Date(times.PUNCH_OUT) - new Date(times.PUNCH_IN)) / 60000;
  }

  if (times.LUNCH_IN && times.PUNCH_OUT) {
    total += (new Date(times.PUNCH_OUT) - new Date(times.LUNCH_IN)) / 60000;
  }

  return Math.round(total);
}

// Agrupa eventos por fecha
function groupByDate(events) {
  const map = {};
  events.forEach((e) => {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e);
  });
  return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
}

// Obtiene rango de fechas
function getDateRange(filter) {
  const now   = new Date();
  const today = now.toISOString().slice(0, 10);

  if (filter === "day") return { from: today, to: today };

  if (filter === "week") {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    return { from: d.toISOString().slice(0, 10), to: today };
  }

  if (filter === "month") {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: d.toISOString().slice(0, 10), to: today };
  }

  return { from: today, to: today };
}

const FILTERS = [
  { key: "day",   label: "Hoy" },
  { key: "week",  label: "Esta semana" },
  { key: "month", label: "Este mes" },
];

export default function MyDashboardPage() {
  const { user }                      = useAuth();
  const [filter, setFilter]           = useState("week");
  const [events, setEvents]           = useState([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const { from, to } = getDateRange(filter);
    getEventsByUserAndRange(user.id, from, to)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, [filter, user]);

  const grouped      = groupByDate(events);
  const totalMinutes = grouped.reduce((acc, [, evts]) => acc + calcDayMinutes(evts), 0);
  const totalDays    = grouped.filter(([, evts]) => calcDayMinutes(evts) > 0).length;

  return (
    <div style={s.page}>
      {/* Encabezado */}
      <div style={s.header}>
        <h2 style={s.title}>Mi Historial</h2>
        <p style={s.sub}>Registro personal de asistencia</p>
      </div>

      {/* Filtros */}
      <div style={s.filterRow}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              ...s.filterBtn,
              background:  filter === f.key ? "#1a1a2e" : "#fff",
              color:       filter === f.key ? "#fff"    : "#555",
              borderColor: filter === f.key ? "#1a1a2e" : "#e0e0e0",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Resumen */}
      <div style={s.summaryRow}>
        <div style={s.summaryCard}>
          <div style={s.summaryValue}>{minutesToDisplay(totalMinutes)}</div>
          <div style={s.summaryLabel}>Horas trabajadas</div>
        </div>
        <div style={s.summaryCard}>
          <div style={s.summaryValue}>{totalDays}</div>
          <div style={s.summaryLabel}>Días registrados</div>
        </div>
      </div>

      {/* Lista de días */}
      {loading ? (
        <div style={s.centered}><div style={s.spinner} /></div>
      ) : grouped.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>📭</div>
          No hay registros en este período
        </div>
      ) : (
        <div style={s.dayList}>
          {grouped.map(([date, dayEvents]) => {
            const mins    = calcDayMinutes(dayEvents);
            const isDone  = dayEvents.some((e) => e.type === "PUNCH_OUT");

            return (
              <div key={date} style={s.dayCard}>
                {/* Cabecera del día */}
                <div style={s.dayHeader}>
                  <span style={s.dayDate}>
                    {formatDate(date + "T12:00:00")}
                  </span>
                  <span style={{
                    ...s.dayBadge,
                    background: isDone ? "#eafaf1" : "#fef9e7",
                    color:      isDone ? "#27ae60" : "#f39c12",
                  }}>
                    {isDone ? minutesToDisplay(mins) : "En curso"}
                  </span>
                </div>

                {/* Eventos del día */}
                <div style={s.eventList}>
                  {dayEvents.map((evt) => (
                    <div key={evt.id} style={s.eventRow}>
                      <span style={s.eventDot} />
                      <span style={s.eventType}>{PUNCH_LABELS[evt.type]}</span>
                      <span style={s.eventTime}>{formatTime(evt.timestamp)}</span>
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

const s = {
  page: {
    padding: "20px 16px 40px",
    maxWidth: "480px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  header: { textAlign: "center", paddingTop: "8px" },
  title:  { margin: 0, fontSize: "1.4rem", fontWeight: 800, color: "#1a1a2e" },
  sub:    { margin: "4px 0 0", fontSize: "0.82rem", color: "#888" },
  filterRow: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
  },
  filterBtn: {
    padding: "8px 16px",
    border: "1.5px solid",
    borderRadius: "20px",
    fontSize: "0.82rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s",
  },
  summaryRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  summaryCard: {
    background: "#fff",
    borderRadius: "14px",
    padding: "20px",
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  summaryValue: {
    fontSize: "1.6rem",
    fontWeight: 800,
    color: "#e94560",
    fontFamily: "monospace",
  },
  summaryLabel: {
    fontSize: "0.75rem",
    color: "#888",
    marginTop: "4px",
    textTransform: "uppercase",
    letterSpacing: "0.3px",
  },
  dayList: { display: "flex", flexDirection: "column", gap: "12px" },
  dayCard: {
    background: "#fff",
    borderRadius: "14px",
    padding: "16px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  dayHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  dayDate: {
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#1a1a2e",
    textTransform: "capitalize",
  },
  dayBadge: {
    fontSize: "0.75rem",
    fontWeight: 700,
    padding: "3px 10px",
    borderRadius: "12px",
  },
  eventList: { display: "flex", flexDirection: "column", gap: "8px" },
  eventRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  eventDot: {
    width: "7px", height: "7px",
    borderRadius: "50%",
    background: "#e94560",
    flexShrink: 0,
  },
  eventType: { fontSize: "0.82rem", color: "#555", flex: 1 },
  eventTime: {
    fontSize: "0.8rem",
    color: "#888",
    fontFamily: "monospace",
  },
  centered: {
    display: "flex", justifyContent: "center",
    alignItems: "center", padding: "40px",
  },
  spinner: {
    width: "32px", height: "32px",
    border: "3px solid rgba(233,69,96,0.2)",
    borderTopColor: "#e94560",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  empty: {
    textAlign: "center",
    color: "#aaa",
    padding: "40px 20px",
    fontSize: "0.9rem",
  },
};