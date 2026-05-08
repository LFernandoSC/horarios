// src/services/exportService.js

/**
 * PATRÓN REPOSITORIO — Capa de Exportación
 * Genera archivos Excel y CSV desde los datos locales.
 * En producción: reemplaza getEventsByUserAndRange con
 * fetch al backend y el resto de la lógica permanece igual.
 */

import * as XLSX from "xlsx";
import { getEventsByUserAndRange } from "./attendanceService.js";
import { getUserById, getUsers }   from "./userService.js";
import { formatTime }              from "../core/utils/dateUtils.js";
import { PUNCH_LABELS }            from "../core/constants/attendanceTypes.js";

// ── Helpers ────────────────────────────────────────────────────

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

function minutesToHHMM(mins) {
  if (!mins || mins <= 0) return "0:00";
  return `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
}

function groupByDate(events) {
  const map = {};
  events.forEach((e) => {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e);
  });
  return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
}

function formatDateLabel(dateStr) {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("es-PE", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

// ── Exportación individual ────────────────────────────────────

/**
 * Exporta el reporte mensual de UN empleado a Excel.
 * Genera dos hojas: Resumen + Detalle de eventos.
 */
export async function exportEmployeeMonthlyReport(userId, year, month) {
  const user = await getUserById(userId);
  if (!user) throw new Error("Empleado no encontrado.");

  // Rango del mes seleccionado
  const from = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to   = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;

  const events  = await getEventsByUserAndRange(userId, from, to);
  const grouped = groupByDate(events);

  // ── Hoja 1: Resumen diario ─────────────────────────────────
  const summaryRows = grouped.map(([date, dayEvents]) => {
    const times   = {};
    dayEvents.forEach((e) => { times[e.type] = e.timestamp; });
    const mins    = calcDayMinutes(dayEvents);
    const isDone  = !!times.PUNCH_OUT;

    return {
      "Fecha":              formatDateLabel(date),
      "Entrada":            times.PUNCH_IN   ? formatTime(times.PUNCH_IN)   : "—",
      "Salida Almuerzo":    times.LUNCH_OUT  ? formatTime(times.LUNCH_OUT)  : "—",
      "Retorno Almuerzo":   times.LUNCH_IN   ? formatTime(times.LUNCH_IN)   : "—",
      "Salida":             times.PUNCH_OUT  ? formatTime(times.PUNCH_OUT)  : "—",
      "Horas Trabajadas":   isDone ? minutesToHHMM(mins) : "En curso",
      "Estado":             isDone ? "Completo" : "Incompleto",
    };
  });

  // Fila de totales
  const totalMins = grouped.reduce((acc, [, evts]) => acc + calcDayMinutes(evts), 0);
  summaryRows.push({
    "Fecha":            "TOTAL",
    "Entrada":          "",
    "Salida Almuerzo":  "",
    "Retorno Almuerzo": "",
    "Salida":           "",
    "Horas Trabajadas": minutesToHHMM(totalMins),
    "Estado":           `${grouped.length} días registrados`,
  });

  // ── Hoja 2: Detalle de eventos ─────────────────────────────
  const detailRows = events.map((evt) => ({
    "Fecha":     evt.date,
    "Tipo":      PUNCH_LABELS[evt.type] ?? evt.type,
    "Hora":      formatTime(evt.timestamp),
    "Timestamp": evt.timestamp,
    "Dispositivo": evt.deviceInfo === "mobile" ? "Móvil" : "Escritorio",
  }));

  // ── Construcción del workbook ─────────────────────────────
  const wb = XLSX.utils.book_new();

  // Hoja resumen
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  wsSummary["!cols"] = [
    { wch: 36 }, { wch: 10 }, { wch: 16 },
    { wch: 18 }, { wch: 10 }, { wch: 16 }, { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen Mensual");

  // Hoja detalle
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  wsDetail["!cols"] = [
    { wch: 12 }, { wch: 22 }, { wch: 10 }, { wch: 26 }, { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, wsDetail, "Detalle de Eventos");

  // ── Descarga ───────────────────────────────────────────────
  const monthName = new Date(year, month - 1, 1)
    .toLocaleDateString("es-PE", { month: "long", year: "numeric" })
    .replace(" ", "_");

  const fileName = `Reporte_${user.name.replace(/ /g, "_")}_${monthName}.xlsx`;
  XLSX.writeFile(wb, fileName);

  return { fileName, totalDays: grouped.length, totalMinutes: totalMins };
}

/**
 * Exporta el reporte de TODOS los empleados del mes (vista consolidada).
 * Una fila por empleado con totales.
 */
export async function exportAllEmployeesMonthlyReport(year, month) {
  const users = await getUsers();
  const from  = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to    = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;

  const rows = [];

  for (const user of users) {
    const events  = await getEventsByUserAndRange(user.id, from, to);
    const grouped = groupByDate(events);
    const totalMins  = grouped.reduce((acc, [, evts]) => acc + calcDayMinutes(evts), 0);
    const diasRegistrados = grouped.filter(([, evts]) => calcDayMinutes(evts) > 0).length;

    rows.push({
      "Nombre":           user.name,
      "Cargo":            user.position,
      "Área":             user.department,
      "Días Registrados": diasRegistrados,
      "Total Horas":      minutesToHHMM(totalMins),
      "Total Minutos":    totalMins,
      "Email":            user.email,
    });
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [
    { wch: 28 }, { wch: 24 }, { wch: 16 },
    { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 28 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Consolidado");

  const monthName = new Date(year, month - 1, 1)
    .toLocaleDateString("es-PE", { month: "long", year: "numeric" })
    .replace(" ", "_");

  const fileName = `Reporte_Consolidado_${monthName}.xlsx`;
  XLSX.writeFile(wb, fileName);

  return { fileName, totalEmployees: users.length };
}