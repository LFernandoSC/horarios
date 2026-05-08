// src/pages/employee/MarkerPage.jsx

import { useState, useEffect, useRef } from "react";
import { useAttendance } from "../../store/AttendanceContext.jsx";
import { useAuth } from "../../store/AuthContext.jsx";
import { PUNCH_TYPES, PUNCH_LABELS } from "../../core/constants/attendanceTypes.js";
import { formatTime, formatDate } from "../../core/utils/dateUtils.js";

// ── Configuración de botones por estado actual ─────────────────
const ACTION_CONFIG = {
  IDLE: {
    nextPunch:   PUNCH_TYPES.PUNCH_IN,
    label:       "Iniciar Jornada",
    icon:        "▶",
    color:       "#27ae60",
    colorDark:   "#1e8449",
    description: "Registra tu entrada al trabajo",
  },
  WORKING: {
    nextPunch:   PUNCH_TYPES.LUNCH_OUT,
    label:       "Salir a Almuerzo",
    icon:        "🍽",
    color:       "#f39c12",
    colorDark:   "#d68910",
    description: "Registra tu salida al almuerzo",
  },
  ON_LUNCH: {
    nextPunch:   PUNCH_TYPES.LUNCH_IN,
    label:       "Volver del Almuerzo",
    icon:        "↩",
    color:       "#2980b9",
    colorDark:   "#1f618d",
    description: "Registra tu retorno al trabajo",
  },
  BACK: {
    nextPunch:   PUNCH_TYPES.PUNCH_OUT,
    label:       "Finalizar Jornada",
    icon:        "⏹",
    color:       "#e94560",
    colorDark:   "#c0392b",
    description: "Registra tu salida del trabajo",
  },
  DONE: {
    nextPunch:   null,
    label:       "Jornada Completada",
    icon:        "✓",
    color:       "#7f8c8d",
    colorDark:   "#616a6b",
    description: "Has completado tu jornada de hoy",
  },
};

const STATUS_LABELS = {
  IDLE:      { text: "Sin iniciar",     bg: "#ecf0f1", color: "#7f8c8d" },
  WORKING:   { text: "En jornada",      bg: "#eafaf1", color: "#27ae60" },
  ON_LUNCH:  { text: "En almuerzo",     bg: "#fef9e7", color: "#f39c12" },
  BACK:      { text: "De vuelta",       bg: "#eaf4fb", color: "#2980b9" },
  DONE:      { text: "Jornada cerrada", bg: "#f9ebea", color: "#e94560" },
};

// ── Cronómetro: tiempo transcurrido desde el último evento ─────
function useElapsedTimer(lastEvent) {
  const [elapsed, setElapsed] = useState("00:00:00");
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!lastEvent?.timestamp) {
      setElapsed("00:00:00");
      return;
    }

    const tick = () => {
      const diff = Math.floor((Date.now() - new Date(lastEvent.timestamp)) / 1000);
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      const s = String(diff % 60).padStart(2, "0");
      setElapsed(`${h}:${m}:${s}`);
    };

    tick();
    intervalRef.current = setInterval(tick, 1000);
    return () => clearInterval(intervalRef.current);
  }, [lastEvent]);

  return elapsed;
}

// ── Componente principal ───────────────────────────────────────
export default function MarkerPage() {
  const { user }                              = useAuth();
  const { status, lastEvent, todayEvents,
          loading, punching, punch }          = useAttendance();

  const [feedback, setFeedback]               = useState(null); // { type, message }
  const [confirming, setConfirming]           = useState(false);
  const elapsed                               = useElapsedTimer(
    status !== "IDLE" && status !== "DONE" ? lastEvent : null
  );

  const config = ACTION_CONFIG[status] ?? ACTION_CONFIG.IDLE;
  const badge  = STATUS_LABELS[status] ?? STATUS_LABELS.IDLE;

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3500);
  };

  // Primer clic → modo confirmación, segundo clic → ejecuta
  const handleButtonClick = async () => {
    if (status === "DONE" || !config.nextPunch || punching) return;

    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 4000); // auto-cancela
      return;
    }

    setConfirming(false);
    const result = await punch(config.nextPunch);

    if (result.success) {
      showFeedback("success", `✅ ${PUNCH_LABELS[config.nextPunch]} registrado correctamente.`);
    } else {
      showFeedback("error", `⚠️ ${result.error}`);
    }
  };

  if (loading) {
    return (
      <div style={s.centered}>
        <div style={s.spinnerLg} />
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* Cabecera de fecha */}
      <div style={s.dateHeader}>
        <span style={s.dateText}>
          {formatDate(new Date().toISOString())}
        </span>
      </div>

      {/* Tarjeta de estado */}
      <div style={s.statusCard}>
        <div style={{ ...s.statusBadge, background: badge.bg, color: badge.color }}>
          {badge.text}
        </div>
        <div style={s.userName}>{user?.name}</div>
        <div style={s.userRole}>{user?.position}</div>
      </div>

      {/* Cronómetro — solo visible si está activo */}
      {(status === "WORKING" || status === "ON_LUNCH" || status === "BACK") && (
        <div style={s.timerBox}>
          <div style={s.timerLabel}>
            {status === "ON_LUNCH" ? "Tiempo en almuerzo" : "Tiempo transcurrido"}
          </div>
          <div style={s.timerDisplay}>{elapsed}</div>
          {lastEvent && (
            <div style={s.timerSince}>
              desde las {formatTime(lastEvent.timestamp)}
            </div>
          )}
        </div>
      )}

      {/* Mensaje de jornada completa */}
      {status === "DONE" && (
        <div style={s.doneBox}>
          <div style={s.doneIcon}>🎉</div>
          <div style={s.doneText}>¡Buen trabajo hoy!</div>
          <div style={s.doneSub}>
            Salida registrada a las {formatTime(lastEvent?.timestamp)}
          </div>
        </div>
      )}

      {/* Botón principal de acción */}
      {status !== "DONE" && (
        <div style={s.buttonArea}>
          {/* Instrucción de confirmación */}
          {confirming && (
            <div style={s.confirmHint}>
              Toca de nuevo para confirmar
            </div>
          )}

          <button
            onClick={handleButtonClick}
            disabled={punching}
            style={{
              ...s.punchBtn,
              background: confirming
                ? `linear-gradient(135deg, ${config.colorDark}, #000)`
                : `linear-gradient(135deg, ${config.color}, ${config.colorDark})`,
              transform: confirming ? "scale(0.96)" : "scale(1)",
              opacity: punching ? 0.7 : 1,
              cursor: punching ? "not-allowed" : "pointer",
            }}
          >
            {punching ? (
              <div style={s.spinnerWhite} />
            ) : (
              <>
                <span style={s.btnIcon}>{config.icon}</span>
                <span style={s.btnLabel}>
                  {confirming ? "¿Confirmar?" : config.label}
                </span>
                <span style={s.btnDesc}>{config.description}</span>
              </>
            )}
          </button>

          {/* Cancelar confirmación */}
          {confirming && (
            <button
              onClick={() => setConfirming(false)}
              style={s.cancelBtn}
            >
              Cancelar
            </button>
          )}
        </div>
      )}

      {/* Feedback toast */}
      {feedback && (
        <div style={{
          ...s.toast,
          background: feedback.type === "success" ? "#eafaf1" : "#fdf2f2",
          borderColor: feedback.type === "success" ? "#27ae60" : "#e94560",
          color: feedback.type === "success" ? "#1e8449" : "#c0392b",
        }}>
          {feedback.message}
        </div>
      )}

      {/* Timeline del día */}
      {todayEvents.length > 0 && (
        <div style={s.timeline}>
          <div style={s.timelineTitle}>Registros de hoy</div>
          {todayEvents.map((evt, i) => (
            <div key={evt.id} style={s.timelineRow}>
              <div style={s.timelineDot} />
              <div style={s.timelineContent}>
                <span style={s.timelineType}>{PUNCH_LABELS[evt.type]}</span>
                <span style={s.timelineHour}>{formatTime(evt.timestamp)}</span>
              </div>
              {i < todayEvents.length - 1 && <div style={s.timelineLine} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────
const s = {
  page: {
    minHeight: "calc(100vh - 120px)",
    background: "#f0f2f5",
    padding: "20px 16px 32px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    maxWidth: "480px",
    margin: "0 auto",
  },
  centered: {
    display: "flex", justifyContent: "center",
    alignItems: "center", minHeight: "60vh",
  },
  dateHeader: {
    width: "100%",
    textAlign: "center",
  },
  dateText: {
    fontSize: "0.8rem",
    color: "#888",
    textTransform: "capitalize",
  },
  statusCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "24px",
    width: "100%",
    textAlign: "center",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  },
  statusBadge: {
    display: "inline-block",
    padding: "4px 14px",
    borderRadius: "20px",
    fontSize: "0.78rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "12px",
  },
  userName: {
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#1a1a2e",
  },
  userRole: {
    fontSize: "0.82rem",
    color: "#888",
    marginTop: "4px",
  },
  timerBox: {
    background: "#1a1a2e",
    borderRadius: "16px",
    padding: "24px",
    width: "100%",
    textAlign: "center",
    boxShadow: "0 4px 20px rgba(26,26,46,0.2)",
  },
  timerLabel: {
    fontSize: "0.75rem",
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: "8px",
  },
  timerDisplay: {
    fontSize: "3rem",
    fontWeight: 800,
    color: "#e94560",
    fontFamily: "monospace",
    letterSpacing: "2px",
  },
  timerSince: {
    fontSize: "0.78rem",
    color: "rgba(255,255,255,0.4)",
    marginTop: "6px",
  },
  doneBox: {
    background: "#fff",
    borderRadius: "16px",
    padding: "32px",
    width: "100%",
    textAlign: "center",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  },
  doneIcon: { fontSize: "2.5rem", marginBottom: "8px" },
  doneText: { fontSize: "1.2rem", fontWeight: 700, color: "#1a1a2e" },
  doneSub:  { fontSize: "0.85rem", color: "#888", marginTop: "6px" },
  buttonArea: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  confirmHint: {
    fontSize: "0.82rem",
    color: "#e94560",
    fontWeight: 600,
    animation: "pulse 0.6s ease infinite alternate",
  },
  punchBtn: {
    width: "100%",
    minHeight: "120px",
    border: "none",
    borderRadius: "20px",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
    transition: "transform 0.15s, opacity 0.15s",
  },
  btnIcon:  { fontSize: "2rem" },
  btnLabel: { fontSize: "1.2rem", fontWeight: 800 },
  btnDesc:  { fontSize: "0.78rem", opacity: 0.8 },
  cancelBtn: {
    background: "transparent",
    border: "1.5px solid #ccc",
    borderRadius: "10px",
    padding: "10px 32px",
    color: "#888",
    fontSize: "0.875rem",
    cursor: "pointer",
  },
  toast: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1.5px solid",
    fontSize: "0.875rem",
    fontWeight: 600,
    textAlign: "center",
    animation: "fadeIn 0.3s ease",
  },
  timeline: {
    background: "#fff",
    borderRadius: "16px",
    padding: "20px",
    width: "100%",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  },
  timelineTitle: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "16px",
  },
  timelineRow: {
    position: "relative",
    paddingLeft: "24px",
    paddingBottom: "16px",
  },
  timelineDot: {
    position: "absolute",
    left: "0",
    top: "4px",
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    background: "#e94560",
  },
  timelineLine: {
    position: "absolute",
    left: "4px",
    top: "14px",
    width: "2px",
    height: "100%",
    background: "#eee",
  },
  timelineContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timelineType: {
    fontSize: "0.875rem",
    color: "#1a1a2e",
    fontWeight: 500,
  },
  timelineHour: {
    fontSize: "0.8rem",
    color: "#888",
    fontFamily: "monospace",
  },
  spinnerLg: {
    width: "40px", height: "40px",
    border: "4px solid rgba(233,69,96,0.2)",
    borderTopColor: "#e94560",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  spinnerWhite: {
    width: "28px", height: "28px",
    border: "3px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
};