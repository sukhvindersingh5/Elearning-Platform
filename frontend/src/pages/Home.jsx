import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveUrl = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

const features = [
  {
    icon: "🎓",
    title: "Structured Curriculum",
    desc: "Curated courses organized into step-by-step modules with study-guide PDFs, cheat sheets, and rich notes.",
  },
  {
    icon: "🤖",
    title: "Course-Scoped AI Tutor",
    desc: "Ask any question while studying and get accurate, cited answers powered by Gemini AI and RAG retrieval.",
  },
  {
    icon: "📝",
    title: "Module MCQ Quizzes",
    desc: "Test your understanding after every module with auto-graded quizzes, score history, and answer explanations.",
  },
  {
    icon: "📈",
    title: "Real-Time Progress",
    desc: "Mark lessons complete as you learn and monitor completion percentages across all enrolled courses.",
  },
  {
    icon: "🔒",
    title: "Secure Role Portals",
    desc: "Dedicated Admin and Student workspaces secured with encrypted passwords and JWT session authentication.",
  },
  {
    icon: "☁️",
    title: "Cloud-Hosted Media",
    desc: "Course thumbnails and study PDFs are delivered reliably via Cloudinary with instant in-browser reading.",
  },
];

const steps = [
  {
    num: "01",
    title: "Choose Your Track",
    desc: "Browse published courses across Web Development, AI & ML, Data Analytics, Design, and Video Editing.",
  },
  {
    num: "02",
    title: "Learn & Ask AI Tutor",
    desc: "Read in-browser PDF study guides and notes while chatting with an AI Tutor trained on that exact course.",
  },
  {
    num: "03",
    title: "Verify Mastery",
    desc: "Complete module MCQ quizzes, review explanations for every answer, and track 100% completion.",
  },
];

export default function Home() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    api
      .get("/courses")
      .then((res) => setCourses((res.data || []).slice(0, 6)))
      .catch(() => setCourses([]));
  }, []);

  return (
    <div className="home-page">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-badge">
            <span>✦</span> AI-Powered Learning Platform
          </div>
          <h1>
            Learn Smarter with{" "}
            <span className="gradient-text">AI Tutoring</span>
            {" "}Built In
          </h1>
          <p className="hero-desc">
            Master in-demand tech and creative skills with structured courses, interactive
            quizzes, real-time progress tracking, and an AI Tutor trained on every course’s materials.
          </p>
          <div className="hero-cta">
            {user ? (
              <Link
                to={user.role === "admin" ? "/admin" : "/student"}
                className="btn btn-primary btn-lg"
                id="hero-dashboard-btn"
              >
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg" id="hero-get-started-btn">
                  Start Learning Free
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg" id="hero-login-btn">
                  Sign In
                </Link>
              </>
            )}
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-value">{courses.length > 0 ? `${courses.length}+` : "5+"}</div>
              <div className="hero-stat-label">Career Courses</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">RAG</div>
              <div className="hero-stat-label">Gemini AI Tutor</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">MCQ</div>
              <div className="hero-stat-label">Instant Quizzes</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">24/7</div>
              <div className="hero-stat-label">Cloud Access</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured Courses (Live from DB) ── */}
      {courses.length > 0 && (
        <section className="section" id="courses">
          <div className="section-tag">✦ Course Catalog</div>
          <h2 className="section-title">Explore Popular Learning Tracks</h2>
          <p className="section-desc">
            Enroll for free to unlock full module study guides, interactive quizzes, and the course AI Tutor.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
              gap: "1.3rem",
              marginTop: "2rem",
            }}
          >
            {courses.map((c) => {
              const modCount = c.modules?.length || 0;
              const lessonCount = (c.modules || []).reduce((sum, m) => sum + (m.lessons?.length || 0), 0);
              return (
                <div
                  key={c._id}
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "14px",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    {c.thumbnail ? (
                      <img
                        src={resolveUrl(c.thumbnail)}
                        alt={c.title}
                        style={{ width: "100%", height: "160px", objectFit: "cover", display: "block" }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "160px",
                          background: "linear-gradient(135deg, #1e293b, #334155)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "2.5rem",
                        }}
                      >
                        📚
                      </div>
                    )}
                    <div style={{ padding: "1.1rem" }}>
                      <h3 style={{ margin: "0 0 0.45rem", fontSize: "1.08rem", color: "#f8fafc" }}>{c.title}</h3>
                      <p style={{ margin: "0 0 0.8rem", fontSize: "0.86rem", color: "#94a3b8", lineHeight: 1.5 }}>
                        {c.description?.length > 110 ? c.description.slice(0, 110) + "…" : c.description}
                      </p>
                      <div style={{ fontSize: "0.78rem", color: "#cbd5e1", display: "flex", gap: "0.9rem" }}>
                        <span>📦 {modCount} Modules</span>
                        <span>📖 {lessonCount} Lessons</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "0 1.1rem 1.1rem" }}>
                    <Link
                      to={user ? (user.role === "admin" ? `/admin/courses/${c._id}` : "/student/courses") : "/register"}
                      className="btn btn-outline"
                      style={{ display: "block", textAlign: "center", padding: "9px 14px", fontSize: "0.86rem" }}
                    >
                      {user ? "Open Course →" : "Enroll Free →"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Features ── */}
      <section className="section" id="features">
        <div className="section-tag">✦ Platform Capabilities</div>
        <h2 className="section-title">Everything you need to learn effectively</h2>
        <p className="section-desc">
          From structured PDF lessons and quizzes to an AI tutor that cites exact course modules — built for modern learners.
        </p>
        <div className="features-grid">
          {features.map((f) => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="section" id="how-it-works">
        <div className="section-tag">✦ Simple Workflow</div>
        <h2 className="section-title">From signup to mastery in 3 steps</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.25rem",
            marginTop: "2rem",
          }}
        >
          {steps.map((st) => (
            <div
              key={st.num}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "14px",
                padding: "1.4rem",
              }}
            >
              <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#60a5fa", marginBottom: "0.5rem" }}>
                {st.num}
              </div>
              <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.08rem", color: "#f8fafc" }}>{st.title}</h3>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8", lineHeight: 1.55 }}>{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to start learning?</h2>
          <p>Create your free student account and unlock all courses, quizzes, and the AI Tutor.</p>
          <div className="cta-buttons">
            {user ? (
              <Link
                to={user.role === "admin" ? "/admin" : "/student"}
                className="btn btn-primary btn-lg"
                id="cta-dashboard-btn"
              >
                Open Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg" id="cta-register-btn">
                  Create Free Account
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg" id="cta-login-btn">
                  I have an account
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="footer-brand">⚡ AI E-Learning Platform</div>
        <div className="footer-copy">© 2026 · Interactive Courses, Quizzes &amp; Gemini AI Tutor</div>
      </footer>
    </div>
  );
}
