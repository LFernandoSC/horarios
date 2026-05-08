// src/core/utils/dateUtils.js

/**
 * Retorna la fecha actual en formato YYYY-MM-DD (zona local)
 */
export function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formatea un timestamp ISO a hora local HH:MM
 */
export function formatTime(isoString) {
  if (!isoString) return "--:--";
  return new Date(isoString).toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Formatea un timestamp ISO a fecha legible
 * Ej: "lunes 8 de mayo, 2025"
 */
export function formatDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("es-PE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Convierte minutos a string legible "Xh YYm"
 */
export function minutesToDisplay(totalMinutes) {
  if (!totalMinutes || totalMinutes < 0) return "0h 00m";
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}