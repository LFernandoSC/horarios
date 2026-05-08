// src/store/AttendanceContext.jsx

/**
 * Estado global del marcador activo.
 * Provee el status actual del usuario en sesión
 * y la función para registrar un punch.
 */

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthContext.jsx";
import {
  getTodayStatus,
  registerPunch,
} from "../services/attendanceService.js";

const AttendanceContext = createContext(null);

export function AttendanceProvider({ children }) {
  const { user } = useAuth();

  const [status, setStatus]           = useState("IDLE");
  const [lastEvent, setLastEvent]     = useState(null);
  const [todayEvents, setTodayEvents] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [punching, setPunching]       = useState(false); // loading del botón

  // Carga el estado del día al montar o cambiar de usuario
  const refreshStatus = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await getTodayStatus(user.id);
      setStatus(result.status);
      setLastEvent(result.lastEvent);
      setTodayEvents(result.todayEvents ?? []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  /**
   * Registra un punch y actualiza el estado local.
   * @returns {{ success, error? }}
   */
  const punch = async (punchType) => {
    if (!user || punching) return { success: false, error: "Operación en curso." };

    setPunching(true);
    try {
      const result = await registerPunch(user.id, punchType);
      if (result.success) {
        await refreshStatus();
      }
      return result;
    } finally {
      setPunching(false);
    }
  };

  return (
    <AttendanceContext.Provider
      value={{ status, lastEvent, todayEvents, loading, punching, punch, refreshStatus }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const ctx = useContext(AttendanceContext);
  if (!ctx) throw new Error("useAttendance debe usarse dentro de <AttendanceProvider>");
  return ctx;
}