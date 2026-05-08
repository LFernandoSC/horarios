// src/core/utils/timeCalc.js

/**
 * Dado el array de eventos del día de un usuario,
 * retorna su estado operativo actual.
 *
 * Posibles estados:
 *   "IDLE"        → No ha marcado nada hoy
 *   "WORKING"     → Marcó PUNCH_IN, aún no sale
 *   "ON_LUNCH"    → Marcó LUNCH_OUT, no retornó
 *   "BACK"        → Retornó del almuerzo (LUNCH_IN)
 *   "DONE"        → Marcó PUNCH_OUT (jornada cerrada)
 */
export function deriveEmployeeStatus(todayEvents) {
  if (!todayEvents || todayEvents.length === 0) return "IDLE";

  // El estado actual = el tipo del último evento registrado
  const lastEvent = todayEvents[todayEvents.length - 1];

  const statusMap = {
    PUNCH_IN:   "WORKING",
    LUNCH_OUT:  "ON_LUNCH",
    LUNCH_IN:   "BACK",
    PUNCH_OUT:  "DONE",
  };

  return statusMap[lastEvent.type] ?? "IDLE";
}

/**
 * Calcula horas trabajadas netas en un día
 * (descuenta tiempo de almuerzo).
 * Retorna minutos totales trabajados.
 */
export function calcNetWorkedMinutes(dayEvents) {
  // Lógica de parejas: PUNCH_IN↔LUNCH_OUT + LUNCH_IN↔PUNCH_OUT
  // Se implementa en detalle en la fase de AttendanceService
}