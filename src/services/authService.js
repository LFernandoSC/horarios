// src/services/authService.js

/**
 * PATRÓN REPOSITORIO — Capa de Autenticación
 *
 * Todas las funciones retornan Promises para simular
 * latencia de red. Cuando integres tu backend real,
 * reemplaza el cuerpo de cada función con fetch/axios
 * sin tocar ningún componente de React.
 */

import { localDb } from "../db/localDb.js";

const FAKE_LATENCY_MS = 400; // Simula latencia de red

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Intenta iniciar sesión.
 * @returns {Promise<{ user, token }>}
 * @throws Error si credenciales inválidas
 */
export async function login(email, password) {
  await delay(FAKE_LATENCY_MS);

  const users = localDb.getUsers();
  const user = users.find(
    (u) => u.email === email && u.passwordHash === password && u.isActive
  );

  if (!user) {
    throw new Error("Credenciales incorrectas o usuario inactivo.");
  }

  // Mock token: en producción vendrá del backend (JWT)
  const session = {
    userId: user.id,
    role: user.role,
    name: user.name,
    token: `mock_token_${user.id}_${Date.now()}`,
    expiresAt: Date.now() + 8 * 60 * 60 * 1000, // 8 horas
  };

  localDb.saveSession(session);

  // No exponemos passwordHash al cliente
  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, token: session.token };
}

/** Cierra sesión y limpia el estado local */
export async function logout() {
  await delay(100);
  localDb.clearSession();
}

/**
 * Recupera la sesión activa (para rehidratar al recargar la página).
 * @returns {Promise<{ user, token } | null>}
 */
export async function getCurrentSession() {
  await delay(100);

  const session = localDb.getSession();
  if (!session) return null;

  // Valida expiración del token mock
  if (Date.now() > session.expiresAt) {
    localDb.clearSession();
    return null;
  }

  const users = localDb.getUsers();
  const user = users.find((u) => u.id === session.userId);
  if (!user) return null;

  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, token: session.token };
}