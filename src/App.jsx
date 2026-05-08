// src/App.jsx

import { useAuth } from "./store/AuthContext.jsx";
import { AttendanceProvider } from "./store/AttendanceContext.jsx";
import AppRouter from "./router/AppRouter.jsx";

export default function App() {
  const { isAuthenticated } = useAuth();

  // Solo activa el provider de asistencia si hay sesión
  if (!isAuthenticated) return <AppRouter />;

  return (
    <AttendanceProvider>
      <AppRouter />
    </AttendanceProvider>
  );
}