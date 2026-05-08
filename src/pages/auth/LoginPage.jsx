// src/pages/auth/LoginPage.jsx

import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../store/AuthContext.jsx";

export default function LoginPage() {
  const { login, isAdmin } = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  // Redirige a la ruta que intentaba visitar, o al home por rol
  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { user } = await login(email.trim(), password);
      const destination = from || (user.role === "ADMIN" ? "/admin" : "/marker");
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Panel izquierdo decorativo */}
      <div style={styles.brand}>
        <div style={styles.brandInner}>
          <div style={styles.logo}>⏱</div>
          <h1 style={styles.brandTitle}>AttendOS</h1>
          <p style={styles.brandSub}>
            Control de asistencia inteligente para tu equipo
          </p>
          <div style={styles.dots}>
            {["PUNCH_IN", "LUNCH", "PUNCH_OUT"].map((label) => (
              <div key={label} style={styles.dotItem}>
                <div style={styles.dot} />
                <span style={styles.dotLabel}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel derecho: formulario */}
      <div style={styles.formPanel}>
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Bienvenido</h2>
          <p style={styles.formSub}>Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Email */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Correo electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@empresa.com"
                required
                disabled={loading}
                style={styles.input}
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                style={styles.input}
                autoComplete="current-password"
              />
            </div>

            {/* Error */}
            {error && (
              <div style={styles.errorBox}>
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              style={{
                ...styles.submitBtn,
                opacity: loading || !email || !password ? 0.6 : 1,
                cursor: loading || !email || !password ? "not-allowed" : "pointer",
              }}
            >
              {loading ? (
                <span style={styles.loadingRow}>
                  <span style={styles.spinner} /> Verificando...
                </span>
              ) : (
                "Ingresar al sistema"
              )}
            </button>
          </form>

          {/* Credenciales de prueba */}
          <div style={styles.demoBox}>
            <p style={styles.demoTitle}>🧪 Credenciales de prueba</p>
            <div style={styles.demoGrid}>
              <div style={styles.demoItem}>
                <span style={styles.demoRole}>Admin</span>
                <code style={styles.demoCode}>admin@empresa.com</code>
                <code style={styles.demoCode}>admin123</code>
              </div>
              <div style={styles.demoItem}>
                <span style={styles.demoRole}>Empleado</span>
                <code style={styles.demoCode}>juan.perez@empresa.com</code>
                <code style={styles.demoCode}>emp123</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Estilos ────────────────────────────────────────────────────
const styles = {
  wrapper: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  brand: {
    flex: "0 0 42%",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px",
  },
  brandInner: {
    color: "#fff",
    maxWidth: "320px",
  },
  logo: {
    fontSize: "3.5rem",
    marginBottom: "16px",
  },
  brandTitle: {
    fontSize: "2.5rem",
    fontWeight: 800,
    margin: "0 0 12px",
    color: "#e94560",
    letterSpacing: "-1px",
  },
  brandSub: {
    fontSize: "1rem",
    color: "rgba(255,255,255,0.65)",
    lineHeight: 1.6,
    margin: "0 0 40px",
  },
  dots: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  dotItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  dot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    background: "#e94560",
    flexShrink: 0,
  },
  dotLabel: {
    fontSize: "0.8rem",
    color: "rgba(255,255,255,0.5)",
    letterSpacing: "1px",
  },
  formPanel: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f0f2f5",
    padding: "40px 20px",
  },
  formCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "40px",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
  },
  formTitle: {
    fontSize: "1.75rem",
    fontWeight: 700,
    color: "#1a1a2e",
    margin: "0 0 6px",
  },
  formSub: {
    color: "#888",
    fontSize: "0.9rem",
    margin: "0 0 32px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    padding: "12px 14px",
    border: "1.5px solid #e0e0e0",
    borderRadius: "8px",
    fontSize: "0.95rem",
    color: "#1a1a2e",
    outline: "none",
    transition: "border-color 0.2s",
    background: "#fafafa",
  },
  errorBox: {
    background: "#fff0f0",
    border: "1px solid #ffcccc",
    borderRadius: "8px",
    padding: "10px 14px",
    color: "#c0392b",
    fontSize: "0.875rem",
  },
  submitBtn: {
    background: "linear-gradient(135deg, #e94560, #c0392b)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "14px",
    fontSize: "1rem",
    fontWeight: 600,
    transition: "opacity 0.2s, transform 0.1s",
    marginTop: "4px",
  },
  loadingRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  spinner: {
    display: "inline-block",
    width: "14px",
    height: "14px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  demoBox: {
    marginTop: "28px",
    padding: "16px",
    background: "#f8f9fa",
    borderRadius: "10px",
    border: "1px dashed #ddd",
  },
  demoTitle: {
    fontSize: "0.8rem",
    color: "#888",
    margin: "0 0 12px",
    fontWeight: 600,
  },
  demoGrid: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  demoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    flex: 1,
    minWidth: "140px",
  },
  demoRole: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#e94560",
    textTransform: "uppercase",
  },
  demoCode: {
    fontSize: "0.75rem",
    color: "#555",
    background: "#fff",
    padding: "2px 6px",
    borderRadius: "4px",
    border: "1px solid #eee",
    display: "block",
  },
};