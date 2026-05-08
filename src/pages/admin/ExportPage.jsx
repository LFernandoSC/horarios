// src/pages/admin/ExportPage.jsx

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { getUsers }         from "../../services/userService.js";
import {
  exportEmployeeMonthlyReport,
  exportAllEmployeesMonthlyReport,
} from "../../services/exportService.js";

const MONTHS = [
  "Enero","Febrero","Marzo","Abril","Mayo","Junio",
  "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre",
];

export default function ExportPage() {
  const [searchParams]          = useSearchParams();
  const preselectedUserId       = searchParams.get("userId");

  const now = new Date();
  const [users,     setUsers]   = useState([]);
  const [mode,      setMode]    = useState(preselectedUserId ? "individual" : "all");
  const [userId,    setUserId]  = useState(preselectedUserId || "");
  const [month,     setMonth]   = useState(now.getMonth() + 1);
  const [year,      setYear]    = useState(now.getFullYear());
  const [loading,   setLoading] = useState(false);
  const [result,    setResult]  = useState(null); // { fileName, ... }
  const [error,     setError]   = useState("");

  useEffect(() => {
    getUsers().then(setUsers);
  }, []);

  const years = [now.getFullYear(), now.getFullYear() - 1];

  const handleExport = async () => {
    setError("");
    setResult(null);
    setLoading(true);

    try {
      let res;
      if (mode === "individual") {
        if (!userId) { setError("Selecciona un empleado."); return; }
        res = await exportEmployeeMonthlyReport(userId, year, month);
      } else {
        res = await exportAllEmployeesMonthlyReport(year, month);
      }
      setResult(res);
    } catch (err) {
      setError(err.message || "Error al generar el reporte.");
    } finally {
      setLoading(false);
    }
  };

  const selectedUser = users.find((u) => u.id === userId);

  return (
    <div style={sx.page}>
      {/* Header */}
      <div style={sx.header}>
        <h1 style={sx.title}>Exportar Reportes</h1>
        <p style={sx.sub}>
          Genera reportes Excel para liquidación de nóminas
        </p>
      </div>

      <div style={sx.layout}>
        {/* Panel de configuración */}
        <div style={sx.configCard}>
          <div style={sx.cardTitle}>⚙️ Configuración del reporte</div>

          {/* Modo */}
          <div style={sx.fieldGroup}>
            <label style={sx.label}>Tipo de reporte</label>
            <div style={sx.modeRow}>
              {[
                { key: "all",        icon: "👥", label: "Todos los empleados" },
                { key: "individual", icon: "👤", label: "Empleado individual"  },
              ].map((m) => (
                <button
                  key={m.key}
                  onClick={() => { setMode(m.key); setResult(null); }}
                  style={{
                    ...sx.modeBtn,
                    background:  mode === m.key ? "#1a1a2e" : "#f0f2f5",
                    color:       mode === m.key ? "#fff"    : "#555",
                    borderColor: mode === m.key ? "#1a1a2e" : "#e0e0e0",
                  }}
                >
                  <span style={{ fontSize: "1.2rem" }}>{m.icon}</span>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selector de empleado (solo modo individual) */}
          {mode === "individual" && (
            <div style={sx.fieldGroup}>
              <label style={sx.label}>Empleado</label>
              <select
                value={userId}
                onChange={(e) => { setUserId(e.target.value); setResult(null); }}
                style={sx.select}
              >
                <option value="">— Selecciona un empleado —</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} · {u.department}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Mes y año */}
          <div style={sx.dateRow}>
            <div style={sx.fieldGroup}>
              <label style={sx.label}>Mes</label>
              <select
                value={month}
                onChange={(e) => { setMonth(Number(e.target.value)); setResult(null); }}
                style={sx.select}
              >
                {MONTHS.map((m, i) => (
                  <option key={i} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div style={sx.fieldGroup}>
              <label style={sx.label}>Año</label>
              <select
                value={year}
                onChange={(e) => { setYear(Number(e.target.value)); setResult(null); }}
                style={sx.select}
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Error */}
          {error && <div style={sx.errorBox}>⚠️ {error}</div>}

          {/* Botón generar */}
          <button
            onClick={handleExport}
            disabled={loading || (mode === "individual" && !userId)}
            style={{
              ...sx.exportBtn,
              opacity: loading || (mode === "individual" && !userId) ? 0.6 : 1,
              cursor:  loading || (mode === "individual" && !userId)
                ? "not-allowed" : "pointer",
            }}
          >
            {loading ? (
              <span style={sx.loadingRow}>
                <span style={sx.spinner} /> Generando Excel...
              </span>
            ) : (
              "📥 Descargar reporte Excel"
            )}
          </button>
        </div>

        {/* Panel de vista previa / resultado */}
        <div style={sx.previewCard}>
          <div style={sx.cardTitle}>📋 Vista previa</div>

          {/* Éxito */}
          {result && (
            <div style={sx.successBox}>
              <div style={sx.successIcon}>✅</div>
              <div style={sx.successTitle}>Reporte generado</div>
              <div style={sx.successFile}>{result.fileName}</div>
              <div style={sx.successMeta}>
                {result.totalDays !== undefined &&
                  `${result.totalDays} días · ${Math.floor((result.totalMinutes || 0) / 60)}h ${(result.totalMinutes || 0) % 60}m`}
                {result.totalEmployees !== undefined &&
                  `${result.totalEmployees} empleados exportados`}
              </div>
            </div>
          )}

          {/* Info previa */}
          {!result && (
            <div style={sx.previewInfo}>
              <div style={sx.previewIcon}>📊</div>

              {mode === "all" ? (
                <>
                  <div style={sx.previewTitle}>Reporte consolidado</div>
                  <div style={sx.previewDesc}>
                    Exporta una fila por empleado con el total
                    de horas trabajadas en {MONTHS[month - 1]} {year}.
                  </div>
                  <div style={sx.previewSheets}>
                    <div style={sx.sheetTag}>📄 Hoja: Consolidado</div>
                  </div>
                </>
              ) : selectedUser ? (
                <>
                  <div style={sx.previewTitle}>{selectedUser.name}</div>
                  <div style={sx.previewDesc}>
                    Reporte detallado de {MONTHS[month - 1]} {year}.
                    Incluye entradas, salidas y horas netas por día.
                  </div>
                  <div style={sx.previewSheets}>
                    <div style={sx.sheetTag}>📄 Resumen Mensual</div>
                    <div style={sx.sheetTag}>📄 Detalle de Eventos</div>
                  </div>
                </>
              ) : (
                <>
                  <div style={sx.previewTitle}>Selecciona un empleado</div>
                  <div style={sx.previewDesc}>
                    Elige un empleado para ver qué contendrá el reporte.
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────
const sx = {
  page: {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    maxWidth: "900px",
  },
  header: {},
  title:  { margin: 0, fontSize: "1.6rem", fontWeight: 800, color: "#1a1a2e" },
  sub:    { margin: "4px 0 0", fontSize: "0.85rem", color: "#aaa" },
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    alignItems: "start",
  },
  configCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  previewCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    minHeight: "320px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  cardTitle: {
    fontSize: "0.8rem",
    fontWeight: 700,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    paddingBottom: "12px",
    borderBottom: "1px solid #f0f0f0",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "0.78rem",
    fontWeight: 700,
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  },
  modeRow: { display: "flex", flexDirection: "column", gap: "8px" },
  modeBtn: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 16px",
    border: "1.5px solid",
    borderRadius: "10px",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s",
    textAlign: "left",
  },
  select: {
    padding: "10px 12px",
    border: "1.5px solid #e0e0e0",
    borderRadius: "8px",
    fontSize: "0.875rem",
    color: "#1a1a2e",
    background: "#fafafa",
    outline: "none",
    cursor: "pointer",
  },
  dateRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  errorBox: {
    background: "#fff0f0",
    border: "1px solid #ffcccc",
    borderRadius: "8px",
    padding: "10px 14px",
    color: "#c0392b",
    fontSize: "0.82rem",
  },
  exportBtn: {
    background: "linear-gradient(135deg, #e94560, #c0392b)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "14px",
    fontSize: "0.95rem",
    fontWeight: 700,
    transition: "opacity 0.2s",
  },
  loadingRow: {
    display: "flex", alignItems: "center",
    justifyContent: "center", gap: "8px",
  },
  spinner: {
    display: "inline-block",
    width: "14px", height: "14px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  successBox: {
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    flex: 1, gap: "8px", padding: "20px",
    background: "#eafaf1", borderRadius: "12px",
    border: "1.5px solid #a9dfbf",
  },
  successIcon:  { fontSize: "2.5rem" },
  successTitle: { fontSize: "1rem", fontWeight: 700, color: "#1e8449" },
  successFile:  {
    fontSize: "0.8rem", color: "#27ae60",
    fontFamily: "monospace", textAlign: "center",
    wordBreak: "break-all",
  },
  successMeta: { fontSize: "0.78rem", color: "#888" },
  previewInfo: {
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    flex: 1, gap: "12px", padding: "20px",
    textAlign: "center",
  },
  previewIcon:   { fontSize: "3rem" },
  previewTitle:  { fontSize: "1rem", fontWeight: 700, color: "#1a1a2e" },
  previewDesc:   { fontSize: "0.82rem", color: "#888", lineHeight: 1.6 },
  previewSheets: { display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" },
  sheetTag: {
    background: "#f0f2f5", color: "#555",
    padding: "4px 12px", borderRadius: "10px",
    fontSize: "0.75rem", fontWeight: 600,
  },
};