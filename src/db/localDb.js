// src/db/localDb.js

import { SEED_USERS, SEED_ATTENDANCE_EVENTS } from "./seed.js";

const KEYS = {
  USERS: "saas_users",
  EVENTS: "saas_attendance_events",
  SESSION: "saas_session",
};

/** Inicializa localStorage con seed data si está vacío */
function initDb() {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem(KEYS.EVENTS)) {
    localStorage.setItem(KEYS.EVENTS, JSON.stringify(SEED_ATTENDANCE_EVENTS));
  }
}

function readCollection(key) {
  initDb();
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function writeCollection(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export const localDb = {
  // USERS
  getUsers: () => readCollection(KEYS.USERS),
  saveUsers: (users) => writeCollection(KEYS.USERS, users),

  // EVENTS
  getEvents: () => readCollection(KEYS.EVENTS),
  saveEvents: (events) => writeCollection(KEYS.EVENTS, events),

  // SESSION
  getSession: () => JSON.parse(localStorage.getItem(KEYS.SESSION) || "null"),
  saveSession: (session) =>
    localStorage.setItem(KEYS.SESSION, JSON.stringify(session)),
  clearSession: () => localStorage.removeItem(KEYS.SESSION),
};