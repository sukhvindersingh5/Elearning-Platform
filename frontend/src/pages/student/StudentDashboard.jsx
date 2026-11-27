import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveUrl = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEnrollments = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/enrollments/my");
        setEnrollments(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load your courses.");
      } finally {
        setLoading(false);
      }
    };
    fetchEnrollments();
  }, []);

  const totalEnrolled = enrollments.length;
  const totalCompletedLessons = enrollments.reduce((sum, e) => sum + (e.completedCount || 0), 0);
  const avgProgress =
    totalEnrolled === 0
      ? 0
      : Math.round(enrollments.reduce((sum, e) => sum + (e.progressPercent || 0), 0) / totalEnrolled);

  return (
    <>
      <Navbar />
      <div className="dashboard-page">
        <div className="dashboard-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1>
              Welcome, <span>{user?.name}</span> 🎓
            </h1>
            <p>Track your enrolled courses, pick up where you left off, and keep learning.</p>
          </div>
          <Link to="/student/courses" className="btn btn-primary" style={{ padding: "10px 20px", fontSize: "0.95rem" }}>
            🔍 Browse All Courses →
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="cards-grid">
          <div className="info-card">
            <div className="info-card-icon">📚</div>
            <h3>{loading ? "—" : totalEnrolled} Enrolled Courses</h3>
            <p>Courses you are currently taking on the platform.</p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">✅</div>
            <h3>{loading ? "—" : totalCompletedLessons} Lessons Completed</h3>
            <p>Total video, PDF, and text lessons you have finished.</p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">📈</div>
            <h3>{loading ? "—" : `${avgProgress}%`} Avg Progress</h3>
            <p>Your average completion across all enrolled courses.</p>
          </div>
        </div>

        {/* My Enrolled Courses */}
        <div style={{ marginTop: "42px" }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.35rem", fontWeight: 600, marginBottom: "20px" }}>
            My Learning
          </h2>

          {error && (
            <p style={{ color: "#fca5a5", marginBottom: "1rem" }}>{error}</p>
          )}

          {loading ? (
            <p style={{ color: "#94a3b8" }}>Loading your courses…</p>
          ) : enrollments.length === 0 ? (
            <div className="info-card" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
              <div className="info-card-icon">🚀</div>
              <h3>No courses yet</h3>
              <p style={{ marginBottom: "1.2rem" }}>
                You haven&apos;t enrolled in any courses yet. Browse the catalog to get started!
              </p>
              <Link to="/student/courses" className="btn btn-primary" style={{ padding: "10px 22px" }}>
                Explore Courses →
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.3rem" }}>
              {enrollments.map((enr) => {
                const c = enr.course;
                return (
                  <div
                    key={enr._id}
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
                          style={{ width: "100%", height: "155px", objectFit: "cover", display: "block" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "155px",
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
                        <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.1rem", color: "#f8fafc" }}>{c.title}</h3>
                        <p style={{ margin: "0 0 0.9rem", fontSize: "0.85rem", color: "#94a3b8" }}>
                          {enr.completedCount} / {enr.totalLessons} lessons completed ({enr.progressPercent}%)
                        </p>
                        <div style={{ width: "100%", height: "8px", background: "rgba(255,255,255,0.12)", borderRadius: "999px", overflow: "hidden" }}>
                          <div
                            style={{
                              width: `${enr.progressPercent}%`,
                              height: "100%",
                              background: enr.progressPercent === 100 ? "#22c55e" : "#3b82f6",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <div style={{ padding: "0 1.1rem 1.1rem" }}>
                      <Link
                        to={`/student/learn/${c._id}`}
                        className="btn btn-primary"
                        style={{ display: "block", textAlign: "center", padding: "9px 14px", fontSize: "0.9rem" }}
                      >
                        {enr.progressPercent === 100 ? "✓ Review Course →" : "▶ Continue Learning →"}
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
