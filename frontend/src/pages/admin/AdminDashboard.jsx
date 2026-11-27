import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const styles = {
  container: { padding: "2rem", maxWidth: "900px", margin: "0 auto" },
  welcome: { fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" },
  subtitle: { color: "#6b7280", marginBottom: "2rem", fontSize: "0.95rem" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1.2rem", marginBottom: "2.5rem" },
  statCard: (color) => ({
    background: "#fff", border: `2px solid ${color}`, borderRadius: "12px", padding: "1.4rem 1.6rem",
    display: "flex", flexDirection: "column", gap: "0.3rem", boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  }),
  statNum: (color) => ({ fontSize: "2.4rem", fontWeight: "800", color }),
  statLabel: { fontSize: "0.88rem", color: "#6b7280", fontWeight: "600" },
  sectionTitle: { fontSize: "1.1rem", fontWeight: "700", marginBottom: "1rem" },
  quickGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem" },
  quickCard: { background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "1.2rem 1.4rem", textDecoration: "none", color: "inherit", display: "block" },
  quickCardTitle: { fontWeight: "700", fontSize: "1rem", marginBottom: "0.3rem" },
  quickCardDesc: { fontSize: "0.85rem", color: "#6b7280" },
  error: { color: "#dc2626", marginBottom: "1rem", padding: "0.5rem 1rem", background: "#fef2f2", borderRadius: "6px" },
};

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
        setCourses(res.data);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load stats.");
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const totalCourses = courses.length;
  const publishedCourses = courses.filter((c) => c.isPublished).length;
  const draftCourses = totalCourses - publishedCourses;

  return (
    <>
      <Navbar />
      <div style={styles.container}>
        <h1 style={styles.welcome}>👋 Welcome, {user?.name || "Admin"}!</h1>
      <p style={styles.subtitle}>Here's an overview of your e-learning platform.</p>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.statsGrid}>
        <div style={styles.statCard("#2563eb")}>
          <span style={styles.statNum("#2563eb")}>{loading ? "—" : totalCourses}</span>
          <span style={styles.statLabel}>📚 Total Courses</span>
        </div>
        <div style={styles.statCard("#16a34a")}>
          <span style={styles.statNum("#16a34a")}>{loading ? "—" : publishedCourses}</span>
          <span style={styles.statLabel}>✅ Published</span>
        </div>
        <div style={styles.statCard("#d97706")}>
          <span style={styles.statNum("#d97706")}>{loading ? "—" : draftCourses}</span>
          <span style={styles.statLabel}>📝 Drafts</span>
        </div>
      </div>

      <div style={styles.sectionTitle}>⚡ Quick Actions</div>
      <div style={styles.quickGrid}>
        <Link to="/admin/courses" style={styles.quickCard}>
          <div style={styles.quickCardTitle}>📂 Manage Courses →</div>
          <div style={styles.quickCardDesc}>View, edit, publish or delete all courses.</div>
        </Link>
        <Link to="/admin/courses?create=1" style={styles.quickCard}>
          <div style={styles.quickCardTitle}>➕ Create New Course →</div>
          <div style={styles.quickCardDesc}>Start building a new course for students.</div>
        </Link>
      </div>
      </div>
    </>
  );
}
