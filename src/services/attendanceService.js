// src/services/attendanceService.js

/**
 * PATRÓN REPOSITORIO — Capa de Asistencia
 * Reemplaza el cuerpo de cada función con fetch/axios
 * cuando conectes tu backend real. Los componentes no cambian.
 */

import { localDb } from "../db/localDb.js";
import { getTodayString } from "../core/utils/dateUtils.js";
import { PUNCH_SEQUENCE } from "../core/constants/attendanceTypes.js";

const FAKE_LATENCY_MS = 300;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateId() {
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Obtiene todos los eventos de un usuario en una fecha dada.
 * @param {string} userId
 * @param {string} date  — formato YYYY-MM-DD (opcional, default hoy)
 */
export async function getEventsByUserAndDate(userId, date = getTodayString()) {
  await delay(FAKE_LATENCY_MS);
  const all = localDb.getEvents();
  return all.filter((e) => e.userId === userId && e.date === date);
}

/**
 * Obtiene todos los eventos de un usuario en un rango de fechas.
 * @param {string} userId
 * @param {string} dateFrom  — YYYY-MM-DD
 * @param {string} dateTo    — YYYY-MM-DD
 */
export async function getEventsByUserAndRange(userId, dateFrom, dateTo) {
  await delay(FAKE_LATENCY_MS);
  const all = localDb.getEvents();
  return all.filter(
    (e) => e.userId === userId && e.date >= dateFrom && e.date <= dateTo
  );
}

/**
 * Obtiene el evento más reciente de HOY para un usuario.
 * Determina el estado actual (IDLE, WORKING, ON_LUNCH, BACK, DONE).
 */
export async function getTodayStatus(userId) {
  const todayEvents = await getEventsByUserAndDate(userId);
  if (todayEvents.length === 0) return { status: "IDLE", lastEvent: null };

  const lastEvent = todayEvents[todayEvents.length - 1];

  const statusMap = {
    PUNCH_IN:  "WORKING",
    LUNCH_OUT: "ON_LUNCH",
    LUNCH_IN:  "BACK",
    PUNCH_OUT: "DONE",
  };

  return {
    status: statusMap[lastEvent.type] ?? "IDLE",
    lastEvent,
    todayEvents,
  };
}

/**
 * Registra un nuevo evento de marcación.
 * Incluye validación de secuencia para evitar marcaciones inválidas.
 * @param {string} userId
 * @param {string} punchType — uno de PUNCH_TYPES
 * @returns {Promise<{ success, event, error? }>}
 */
export async function registerPunch(userId, punchType) {
  await delay(FAKE_LATENCY_MS);

  const todayEvents = await getEventsByUserAndDate(userId);
  const lastType = todayEvents.length > 0
    ? todayEvents[todayEvents.length - 1].type
    : null;

  // Validación de secuencia
  const expectedIndex = lastType
    ? PUNCH_SEQUENCE.indexOf(lastType) + 1
    : 0;

  const expectedType = PUNCH_SEQUENCE[expectedIndex];

  if (punchType !== expectedType) {
    return {
      success: false,
      error: `Acción inválida. Se esperaba: "${expectedType}" pero se intentó: "${punchType}".`,
    };
  }

  // Prevención de doble registro (ventana de 30 segundos)
  if (lastType === punchType) {
    return {
      success: false,
      error: "Ya registraste esta acción recientemente.",
    };
  }

  const newEvent = {
    id:         generateId(),
    userId,
    type:       punchType,
    timestamp:  new Date().toISOString(),
    date:       getTodayString(),
    deviceInfo: window.innerWidth < 768 ? "mobile" : "desktop",
    note:       null,
  };

  const allEvents = localDb.getEvents();
  localDb.saveEvents([...allEvents, newEvent]);

  return { success: true, event: newEvent };
}

/**
 * Obtiene el estado de TODOS los empleados activos hoy.
 * Usado por el Dashboard Administrativo Global.
 */
export async function getAllEmployeesTodayStatus(users) {
  await delay(FAKE_LATENCY_MS);
  const today = getTodayString();
  const allEvents = localDb.getEvents();

  return users.map((user) => {
    const todayEvents = allEvents.filter(
      (e) => e.userId === user.id && e.date === today
    );
    const lastEvent = todayEvents[todayEvents.length - 1] ?? null;

    const statusMap = {
      PUNCH_IN:  "WORKING",
      LUNCH_OUT: "ON_LUNCH",
      LUNCH_IN:  "BACK",
      PUNCH_OUT: "DONE",
    };

    return {
      user,
      status:      lastEvent ? (statusMap[lastEvent.type] ?? "IDLE") : "IDLE",
      lastEvent,
      todayEvents,
    };
  });
}