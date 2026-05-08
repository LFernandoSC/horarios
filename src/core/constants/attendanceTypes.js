// src/core/constants/attendanceTypes.js

export const PUNCH_TYPES = {
  PUNCH_IN:  "PUNCH_IN",
  LUNCH_OUT: "LUNCH_OUT",
  LUNCH_IN:  "LUNCH_IN",
  PUNCH_OUT: "PUNCH_OUT",
};

// Etiquetas legibles para UI
export const PUNCH_LABELS = {
  PUNCH_IN:  "Inicio de jornada",
  LUNCH_OUT: "Salida a almuerzo",
  LUNCH_IN:  "Retorno de almuerzo",
  PUNCH_OUT: "Fin de jornada",
};

// Orden secuencial obligatorio
export const PUNCH_SEQUENCE = [
  PUNCH_TYPES.PUNCH_IN,
  PUNCH_TYPES.LUNCH_OUT,
  PUNCH_TYPES.LUNCH_IN,
  PUNCH_TYPES.PUNCH_OUT,
];