import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getSavedCredentials,
  saveCredential,
  removeSavedCredential,
} from "../utils/savedCredentials";

export default function Login() {
  const [mode, setMode] = useState("student"); // "student" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [savedList, setSavedList] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const isAdmin = mode === "admin";

  useEffect(() => {
    setSavedList(getSavedCredentials(mode));
  }, [mode]);

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setError("");
    setEmail("");
    setPassword("");
  };

  const handleSelectSaved = (cred) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError("");
  };

  const handleRemoveSaved = (e, cred) => {
    e.stopPropagation();
    removeSavedCredential(cred.email, cred.role);
    setSavedList(getSavedCredentials(mode));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      // Role from DB must match the selected mode
      if (data.role !== mode) {
        setError(
          mode === "admin"
            ? "This account does not have admin privileges."
            : "Please use the Admin login for this account."
        );
        setLoading(false);
        return;
      }
      if (remember) {
        saveCredential({
          email,
          password,
          name: data.name,
          role: data.role,
        });
      }
      navigate(data.role === "admin" ? "/admin" : "/student");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`login-page ${isAdmin ? "login-page--admin" : "login-page--student"}`}>
      {/* Animated background blobs */}
      <div className="login-blob login-blob-1" />
      <div className="login-blob login-blob-2" />
      <div className="login-blob login-blob-3" />

      <div className="login-card">
        {/* Brand */}
        <Link to="/" className="auth-logo" id="login-home-link">
          ⚡ AI E-Learning
        </Link>

        {/* Mode toggle */}
        <div className="role-toggle" id="role-toggle">
          <div
            className="role-toggle-slider"
            style={{ transform: isAdmin ? "translateX(100%)" : "translateX(0)" }}
          />
          <button
            type="button"
            id="toggle-student-btn"
            className={`role-toggle-btn ${!isAdmin ? "active" : ""}`}
            onClick={() => handleModeSwitch("student")}
          >
            <span className="role-toggle-icon">🎓</span>
            Student
          </button>
          <button
            type="button"
            id="toggle-admin-btn"
            className={`role-toggle-btn ${isAdmin ? "active" : ""}`}
            onClick={() => handleModeSwitch("admin")}
          >
            <span className="role-toggle-icon">⚙️</span>
            Admin
          </button>
        </div>

        {/* Heading — animates on switch */}
        <div className="login-heading">
          <h1 key={mode} className="login-title">
            {isAdmin ? "Admin Portal" : "Welcome back"}
          </h1>
          <p className="login-subtitle" key={`sub-${mode}`}>
            {isAdmin
              ? "Restricted access — authorised personnel only."
              : "Sign in to continue your learning journey."}
          </p>
        </div>

        {/* Saved Credentials Suggestions */}
        {savedList.length > 0 && (
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "10px",
              padding: "10px 12px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "var(--text-muted, #94a3b8)",
                marginBottom: "8px",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              🔑 Saved {isAdmin ? "Admin" : "Student"} Credentials (Click to fill)
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {savedList.map((cred) => {
                const isSelected = email === cred.email && password === cred.password;
                return (
                  <div
                    key={`${cred.role}-${cred.email}`}
                    onClick={() => handleSelectSaved(cred)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && handleSelectSaved(cred)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      padding: "7px 10px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      background: isSelected
                        ? "rgba(99, 102, 241, 0.22)"
                        : "rgba(255, 255, 255, 0.04)",
                      border: isSelected
                        ? "1px solid rgba(129, 140, 248, 0.65)"
                        : "1px solid rgba(255, 255, 255, 0.08)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ textAlign: "left", overflow: "hidden" }}>
                      <div
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#f8fafc",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {cred.name || cred.email}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "#94a3b8",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {cred.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      title="Remove saved credential"
                      onClick={(e) => handleRemoveSaved(e, cred)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#94a3b8",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        padding: "2px 6px",
                        borderRadius: "4px",
                        flexShrink: 0,
                      }}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} id="login-form" className="login-form">
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-wrapper">
              <span className="input-icon">✉</span>
              <input
                id="login-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-wrapper" style={{ position: "relative" }}>
              <span className="input-icon">🔒</span>
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{ paddingRight: "40px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#94a3b8",
                  fontSize: "0.95rem",
                  padding: "2px",
                }}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "0.84rem",
              color: "#cbd5e1",
              cursor: "pointer",
              marginBottom: "10px",
              userSelect: "none",
            }}
          >
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              style={{ width: "auto", accentColor: "#6366f1", cursor: "pointer" }}
            />
            Save credentials on this device for quick login
          </label>

          {error && (
            <div className="form-error">
              <span>⚠</span> {error}
            </div>
          )}

          <button
            type="submit"
            id="login-submit-btn"
            className={`login-submit-btn ${isAdmin ? "login-submit-btn--admin" : "login-submit-btn--student"}`}
            disabled={loading}
          >
            {loading ? (
              <span className="spinner" />
            ) : (
              <>
                {isAdmin ? "Access Admin Panel" : "Sign In"} →
              </>
            )}
          </button>
        </form>

        {!isAdmin && (
          <p className="auth-footer">
            Don't have an account?{" "}
            <Link to="/register" id="login-register-link">Create one free</Link>
          </p>
        )}
      </div>
    </div>
  );
}
