import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { saveCredential } from "../utils/savedCredentials";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await register(name, email, password);
      if (remember) {
        saveCredential({
          email,
          password,
          name: data?.name || name,
          role: data?.role || "student",
        });
      }
      navigate("/student");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo" id="register-home-link">⚡ AI E-Learning</Link>

        <h1>Create account</h1>
        <p className="auth-subtitle">Join for free — no credit card required.</p>

        <form onSubmit={handleSubmit} id="register-form">
          <div className="form-group">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              autoComplete="new-password"
            />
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
            id="register-submit-btn"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ marginTop: "8px", padding: "13px" }}
          >
            {loading ? "Creating account…" : "Create Account →"}
          </button>
        </form>

        <div className="divider" />
        <p className="auth-footer" style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          By registering you get a <strong style={{ color: "var(--text-secondary)" }}>student</strong> account.
          Admin accounts are created separately.
        </p>
        <p className="auth-footer mt-8">
          Already have an account?{" "}
          <Link to="/login" id="register-login-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
