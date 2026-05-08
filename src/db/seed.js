// src/db/seed.js

/**
 * ESQUEMA RELACIONAL SIMULADO
 *
 * users           → tabla de usuarios/empleados
 * attendanceEvents → tabla de eventos de marcación (append-only log)
 *
 * Relaciones:
 *   attendanceEvents.userId → users.id  (N:1)
 */

export const SEED_USERS = [
  {
    id: "usr_001",
    email: "admin@empresa.com",
    passwordHash: "admin123",          // En producción: bcrypt hash
    name: "Carolina Méndez",
    role: "ADMIN",                     // "ADMIN" | "EMPLOYEE"
    avatarInitials: "CM",
    department: "Gerencia",
    position: "Administradora General",
    isActive: true,
    createdAt: "2024-01-15T08:00:00Z",
  },
  {
    id: "usr_002",
    email: "juan.perez@empresa.com",
    passwordHash: "emp123",
    name: "Juan Pérez",
    role: "EMPLOYEE",
    avatarInitials: "JP",
    department: "Operaciones",
    position: "Técnico Senior",
    isActive: true,
    createdAt: "2024-02-01T08:00:00Z",
  },
  {
    id: "usr_003",
    email: "lucia.torres@empresa.com",
    passwordHash: "emp123",
    name: "Lucía Torres",
    role: "EMPLOYEE",
    avatarInitials: "LT",
    department: "Ventas",
    position: "Ejecutiva Comercial",
    isActive: true,
    createdAt: "2024-02-10T08:00:00Z",
  },
];

/**
 * EVENTO DE ASISTENCIA
 *
 * type puede ser:
 *   "PUNCH_IN"    → Inicio de jornada
 *   "LUNCH_OUT"   → Salida a almuerzo
 *   "LUNCH_IN"    → Retorno de almuerzo
 *   "PUNCH_OUT"   → Fin de jornada
 *
 * Cada evento es inmutable (append-only).
 * El estado actual del empleado se DERIVA
 * leyendo el último evento del día.
 */
export const SEED_ATTENDANCE_EVENTS = [
  {
    id: "evt_001",
    userId: "usr_002",
    type: "PUNCH_IN",
    timestamp: "2025-05-07T08:02:11Z",
    date: "2025-05-07",               // Índice de búsqueda rápida por día
    deviceInfo: "mobile",             // "mobile" | "desktop" (UX info)
    note: null,
  },
  {
    id: "evt_002",
    userId: "usr_002",
    type: "LUNCH_OUT",
    timestamp: "2025-05-07T13:01:45Z",
    date: "2025-05-07",
    deviceInfo: "mobile",
    note: null,
  },
  {
    id: "evt_003",
    userId: "usr_002",
    type: "LUNCH_IN",
    timestamp: "2025-05-07T14:05:30Z",
    date: "2025-05-07",
    deviceInfo: "mobile",
    note: null,
  },
  {
    id: "evt_004",
    userId: "usr_002",
    type: "PUNCH_OUT",
    timestamp: "2025-05-07T18:00:05Z",
    date: "2025-05-07",
    deviceInfo: "mobile",
    note: null,
  },
  // Lucía solo marcó inicio hoy (simula empleada activa en jornada)
  {
    id: "evt_005",
    userId: "usr_003",
    type: "PUNCH_IN",
    timestamp: "2025-05-08T08:55:00Z",
    date: "2025-05-08",
    deviceInfo: "mobile",
    note: null,
  },
];