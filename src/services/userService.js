// src/services/userService.js

/**
 * PATRÓN REPOSITORIO — Capa de Usuarios
 */

import { localDb } from "../db/localDb.js";

const FAKE_LATENCY_MS = 250;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitize(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

/** Obtiene todos los usuarios activos (sin passwordHash) */
export async function getUsers() {
  await delay(FAKE_LATENCY_MS);
  return localDb.getUsers().filter((u) => u.isActive).map(sanitize);
}

/** Obtiene un usuario por ID */
export async function getUserById(userId) {
  await delay(FAKE_LATENCY_MS);
  const user = localDb.getUsers().find((u) => u.id === userId);
  return sanitize(user);
}

/** Obtiene solo empleados (excluye admins) */
export async function getEmployees() {
  await delay(FAKE_LATENCY_MS);
  return localDb
    .getUsers()
    .filter((u) => u.isActive && u.role === "EMPLOYEE")
    .map(sanitize);
}