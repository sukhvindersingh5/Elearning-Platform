import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveUrl = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

export default function AdminDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/courses");
        setCourses(res.data || []);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load dashboard overview.");
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const totalCourses = courses.length;
  const publishedCourses = courses.filter((c) => c.isPublished).length;
  const totalModules = courses.reduce((sum, c) => sum + (c.modules?.length || 0), 0);
  const totalLessons = courses.reduce(
    (sum, c) => sum + (c.modules || []).reduce((mSum, m) => mSum + (m.lessons?.length || 0), 0),
    0
  );

  return (
    <>
      <Navbar />
      <div className="dashboard-page">
        {/* Header */}
        <div
          className="dashboard-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <h1>
              Welcome back, <span>{user?.name || "Admin"}</span>
            </h1>
            <p>Manage your courses, modules, study materials, quizzes, and AI Tutor knowledge base.</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/admin/courses" className="btn btn-primary" style={{ padding: "10px 20px", fontSize: "0.92rem" }}>
              📂 Manage Courses →
            </Link>
          </div>
        </div>

        {error && (
          <div
            style={{
              color: "#fca5a5",
              background: "rgba(220,38,38,0.15)",
              border: "1px solid rgba(220,38,38,0.3)",
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              marginBottom: "1.5rem",
            }}
          >
            ⚠ {error}
          </div>
        )}

        {/* KPI Cards */}
        <div className="cards-grid">
          <div className="info-card">
            <div className="info-card-icon">📚</div>
            <h3>{loading ? "—" : totalCourses} Total Courses</h3>
            <p>All courses created on the platform ({loading ? "—" : publishedCourses} live to students).</p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">📦</div>
            <h3>{loading ? "—" : totalModules} Modules</h3>
            <p>Structured curriculum sections organized across your courses.</p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">📖</div>
            <h3>{loading ? "—" : totalLessons} Lessons</h3>
            <p>PDF study guides, videos, and text lessons hosted and ready.</p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">🤖</div>
            <h3>Gemini AI Tutor</h3>
            <p>Open any course editor to sync PDFs &amp; notes with the RAG knowledge index.</p>
          </div>
        </div>

        {/* Course Overview List */}
        <div style={{ marginTop: "42px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "18px",
              flexWrap: "wrap",
              gap: "0.5rem",
            }}
          >
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.35rem", fontWeight: 600, margin: 0 }}>
              Course Catalog Overview
            </h2>
            <Link to="/admin/courses" style={{ color: "#60a5fa", textDecoration: "none", fontSize: "0.9rem", fontWeight: 600 }}>
              View &amp; Edit All →
            </Link>
          </div>

          {loading ? (
            <p style={{ color: "#94a3b8" }}>Loading courses…</p>
          ) : courses.length === 0 ? (
            <div className="info-card" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
              <div className="info-card-icon">➕</div>
              <h3>No courses yet</h3>
              <p style={{ marginBottom: "1.2rem" }}>Create your first course to start adding modules and lessons.</p>
              <Link to="/admin/courses" className="btn btn-primary" style={{ padding: "10px 22px" }}>
                Create First Course →
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "1.25rem",
              }}
            >
              {courses.map((c) => {
                const modCount = c.modules?.length || 0;
                const lessonCount = (c.modules || []).reduce((sum, m) => sum + (m.lessons?.length || 0), 0);
                return (
                  <div
                    key={c._id}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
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
                          style={{ width: "100%", height: "145px", objectFit: "cover", display: "block" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "145px",
                            background: "linear-gradient(135deg, #1e293b, #334155)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "2.2rem",
                          }}
                        >
                          📚
                        </div>
                      )}
                      <div style={{ padding: "1.05rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
                          <h3 style={{ margin: 0, fontSize: "1.06rem", color: "#f8fafc" }}>{c.title}</h3>
                          <span
                            style={{
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              padding: "0.2rem 0.55rem",
                              borderRadius: "999px",
                              background: c.isPublished ? "rgba(34,197,94,0.16)" : "rgba(245,158,11,0.16)",
                              color: c.isPublished ? "#4ade80" : "#fbbf24",
                              flexShrink: 0,
                            }}
                          >
                            {c.isPublished ? "Published" : "Draft"}
                          </span>
                        </div>
                        <p style={{ margin: "0 0 0.65rem", fontSize: "0.84rem", color: "#94a3b8" }}>
                          {modCount} module{modCount !== 1 ? "s" : ""} · {lessonCount} lesson{lessonCount !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <div style={{ padding: "0 1.05rem 1.05rem" }}>
                      <Link
                        to={`/admin/courses/${c._id}`}
                        className="btn btn-primary"
                        style={{ display: "block", textAlign: "center", padding: "8px 14px", fontSize: "0.88rem" }}
                      >
                        Edit Modules, Quizzes &amp; AI →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
