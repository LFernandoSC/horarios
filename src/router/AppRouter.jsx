// src/router/AppRouter.jsx

import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { RoleRoute } from "./RoleRoute.jsx";

// Pages
import LoginPage           from "../pages/auth/LoginPage.jsx";
import MarkerPage          from "../pages/employee/MarkerPage.jsx";
import MyDashboardPage     from "../pages/employee/MyDashboardPage.jsx";
import AdminDashboardPage  from "../pages/admin/AdminDashboardPage.jsx";
import EmployeeProfilePage from "../pages/admin/EmployeeProfilePage.jsx";
import ExportPage          from "../pages/admin/ExportPage.jsx";

// Layouts
import EmployeeLayout from "../layouts/EmployeeLayout.jsx";
import AdminLayout    from "../layouts/AdminLayout.jsx";

export default function AppRouter() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      {/* Ruta pública */}
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to={isAdmin ? "/admin" : "/marker"} replace />
            : <LoginPage />
        }
      />

      {/* ── RUTAS DE EMPLEADO ───────────────────────────────── */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/marker" replace />} />
        <Route path="marker"    element={<MarkerPage />} />
        <Route path="dashboard" element={<MyDashboardPage />} />
      </Route>

      {/* ── RUTAS DE ADMINISTRADOR ──────────────────────────── */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["ADMIN"]} fallback="/marker">
              <AdminLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="employee/:userId" element={<EmployeeProfilePage />} />
        <Route path="export"           element={<ExportPage />} />
        {/* El admin también accede a su propio marcador */}
        <Route path="marker"    element={<MarkerPage />} />
        <Route path="dashboard" element={<MyDashboardPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}