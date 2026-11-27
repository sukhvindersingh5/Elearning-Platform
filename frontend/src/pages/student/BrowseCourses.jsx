import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveUrl = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

const s = {
  page: { padding: "2rem", maxWidth: "1100px", margin: "0 auto", color: "#f8fafc" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" },
  title: { fontSize: "1.8rem", fontWeight: "700", margin: 0, color: "#f8fafc" },
  subtitle: { color: "#94a3b8", margin: "0.3rem 0 0", fontSize: "0.95rem" },
  searchWrap: { marginBottom: "1.8rem" },
  searchInput: {
    width: "100%", maxWidth: "420px", padding: "0.65rem 1rem",
    borderRadius: "8px", border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.06)", color: "#f8fafc", fontSize: "0.95rem",
    outline: "none", boxSizing: "border-box",
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.4rem" },
  card: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px", overflow: "hidden", display: "flex", flexDirection: "column",
    justifyContent: "space-between",
  },
  thumb: { width: "100%", height: "170px", objectFit: "cover", display: "block" },
  thumbPlaceholder: {
    width: "100%", height: "170px", background: "linear-gradient(135deg, #1e293b, #334155)",
    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem",
  },
  cardBody: { padding: "1.2rem", flex: 1, display: "flex", flexDirection: "column", gap: "0.5rem" },
  courseTitle: { fontSize: "1.15rem", fontWeight: "700", color: "#f8fafc", margin: 0 },
  courseDesc: { fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.5, margin: 0, flex: 1 },
  meta: { fontSize: "0.8rem", color: "#94a3b8", display: "flex", gap: "0.8rem", flexWrap: "wrap", marginTop: "0.4rem" },
  cardFooter: { padding: "0 1.2rem 1.2rem" },
  btnEnroll: {
    width: "100%", padding: "0.65rem 1rem", background: "#2563eb", color: "#fff",
    border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "0.92rem", cursor: "pointer",
  },
  btnContinue: {
    display: "block", textAlign: "center", textDecoration: "none",
    width: "100%", padding: "0.65rem 1rem", background: "#16a34a", color: "#fff",
    borderRadius: "8px", fontWeight: "600", fontSize: "0.92rem", boxSizing: "border-box",
  },
  error: { color: "#fca5a5", background: "rgba(220,38,38,0.15)", border: "1px solid rgba(220,38,38,0.3)", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1rem" },
};

export default function BrowseCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [coursesRes, enrollRes] = await Promise.all([
          api.get("/courses"),
          api.get("/enrollments/my"),
        ]);
        setCourses(coursesRes.data || []);
        const ids = new Set((enrollRes.data || []).map((e) => e.course?._id));
        setEnrolledIds(ids);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load courses.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    setError("");
    try {
      await api.post(`/enrollments/${courseId}`);
      setEnrolledIds((prev) => new Set([...prev, courseId]));
      navigate(`/student/learn/${courseId}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to enroll.");
    } finally {
      setEnrollingId(null);
    }
  };

  const filtered = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  });

  const countLessons = (course) =>
    (course.modules || []).reduce((sum, m) => sum + (m.lessons?.length || 0), 0);

  return (
    <>
      <Navbar />
      <div style={s.page}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>🔍 Browse Courses</h1>
            <p style={s.subtitle}>Explore published courses and start learning at your own pace.</p>
          </div>
          <Link to="/student" className="btn btn-outline" style={{ padding: "8px 16px", fontSize: "0.88rem" }}>
            ← Back to Dashboard
          </Link>
        </div>

        <div style={s.searchWrap}>
          <input
            style={s.searchInput}
            type="text"
            placeholder="Search courses by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && <div style={s.error}>{error}</div>}

        {loading ? (
          <p style={{ color: "#94a3b8" }}>Loading courses…</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: "#94a3b8" }}>No published courses match your search.</p>
        ) : (
          <div style={s.grid}>
            {filtered.map((course) => {
              const isEnrolled = enrolledIds.has(course._id);
              const moduleCount = course.modules?.length || 0;
              const lessonCount = countLessons(course);
              return (
                <div key={course._id} style={s.card}>
                  <div>
                    {course.thumbnail ? (
                      <img src={resolveUrl(course.thumbnail)} alt={course.title} style={s.thumb} />
                    ) : (
                      <div style={s.thumbPlaceholder}>📚</div>
                    )}
                    <div style={s.cardBody}>
                      <h3 style={s.courseTitle}>{course.title}</h3>
                      <p style={s.courseDesc}>
                        {course.description?.length > 130
                          ? course.description.slice(0, 130) + "…"
                          : course.description}
                      </p>
                      <div style={s.meta}>
                        <span>📦 {moduleCount} module{moduleCount !== 1 ? "s" : ""}</span>
                        <span>📖 {lessonCount} lesson{lessonCount !== 1 ? "s" : ""}</span>
                        {course.createdBy?.name && <span>👤 {course.createdBy.name}</span>}
                      </div>
                    </div>
                  </div>
                  <div style={s.cardFooter}>
                    {isEnrolled ? (
                      <Link to={`/student/learn/${course._id}`} style={s.btnContinue}>
                        ▶ Continue Learning →
                      </Link>
                    ) : (
                      <button
                        style={s.btnEnroll}
                        onClick={() => handleEnroll(course._id)}
                        disabled={enrollingId === course._id}
                      >
                        {enrollingId === course._id ? "Enrolling…" : "＋ Enroll Now"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
