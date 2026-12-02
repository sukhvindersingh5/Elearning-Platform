import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveUrl = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

const styles = {
  container: { padding: "2rem", maxWidth: "1100px", margin: "0 auto" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" },
  title: { fontSize: "1.8rem", fontWeight: "700", margin: 0 },
  btnPrimary: { padding: "0.5rem 1.2rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.95rem" },
  btnDanger: { padding: "0.4rem 0.9rem", background: "#dc2626", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.85rem" },
  btnSecondary: { padding: "0.4rem 0.9rem", background: "#6b7280", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.85rem" },
  btnSuccess: { padding: "0.4rem 0.9rem", background: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.85rem" },
  btnWarning: { padding: "0.4rem 0.9rem", background: "#d97706", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.85rem" },
  form: { background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "1.5rem", marginBottom: "2rem" },
  formTitle: { fontSize: "1.1rem", fontWeight: "700", marginBottom: "1rem" },
  formRow: { display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem", alignItems: "flex-start" },
  input: { padding: "0.5rem 0.8rem", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "0.95rem", flex: 1, minWidth: "150px" },
  textarea: { padding: "0.5rem 0.8rem", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "0.95rem", flex: 2, minWidth: "200px", minHeight: "80px", resize: "vertical" },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: "10px", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", color: "#111827" },
  th: { background: "#f3f4f6", padding: "0.75rem 1rem", textAlign: "left", fontWeight: "700", fontSize: "0.9rem", borderBottom: "1px solid #e5e7eb", color: "#111827" },
  td: { padding: "0.75rem 1rem", borderBottom: "1px solid #f0f0f0", verticalAlign: "middle", color: "#111827" },
  badge: (published) => ({
    display: "inline-block", padding: "0.2rem 0.7rem", borderRadius: "20px", fontSize: "0.78rem", fontWeight: "700",
    background: published ? "#dcfce7" : "#fef9c3", color: published ? "#15803d" : "#92400e"
  }),
  thumb: { width: "60px", height: "45px", objectFit: "cover", borderRadius: "5px", border: "1px solid #e5e7eb" },
  thumbPlaceholder: { width: "60px", height: "45px", background: "#e5e7eb", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" },
  error: { color: "#dc2626", marginBottom: "1rem", padding: "0.5rem 1rem", background: "#fef2f2", borderRadius: "6px" },
  actions: { display: "flex", gap: "0.4rem", flexWrap: "wrap" },
  manageLink: { padding: "0.4rem 0.9rem", background: "#2563eb", color: "#fff", borderRadius: "6px", textDecoration: "none", fontWeight: "600", fontSize: "0.85rem" },
  uploadLabel: { padding: "0.4rem 0.7rem", background: "#7c3aed", color: "#fff", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.8rem", whiteSpace: "nowrap" },
};

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [uploadingId, setUploadingId] = useState(null);

  const fetchCourses = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/courses");
      setCourses(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load courses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      const res = await api.post("/courses", formData);
      setCourses((prev) => [res.data, ...prev]);
      setFormData({ title: "", description: "" });
      setShowForm(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create course.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (course) => {
    try {
      const res = await api.put(`/courses/${course._id}`, { isPublished: !course.isPublished });
      setCourses((prev) => prev.map((c) => (c._id === course._id ? res.data : c)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update course.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course? This action cannot be undone.")) return;
    try {
      await api.delete(`/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete course.");
    }
  };

  const handleThumbnailUpload = async (courseId, file) => {
    if (!file) return;
    setUploadingId(courseId);
    try {
      const fd = new FormData();
      fd.append("thumbnail", file);
      const res = await api.post(`/courses/${courseId}/thumbnail`, fd);
      setCourses((prev) => prev.map((c) => (c._id === courseId ? { ...c, thumbnail: res.data.thumbnail } : c)));
    } catch (err) {
      alert(err.response?.data?.message || "Thumbnail upload failed.");
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <>
      <Navbar />
      <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📚 Manage Courses</h1>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Link to="/admin" style={{ color: "#2563eb", textDecoration: "none", fontSize: "0.9rem" }}>← Admin Dashboard</Link>
          <button style={styles.btnPrimary} onClick={() => setShowForm((v) => !v)}>
            {showForm ? "✕ Cancel" : "＋ Create Course"}
          </button>
        </div>
      </div>

      {showForm && (
        <div style={styles.form}>
          <div style={styles.formTitle}>Create New Course</div>
          {formError && <div style={styles.error}>{formError}</div>}
          <form onSubmit={handleCreate}>
            <div style={styles.formRow}>
              <input
                style={styles.input}
                placeholder="Course Title *"
                value={formData.title}
                onChange={(e) => setFormData((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div style={styles.formRow}>
              <textarea
                style={styles.textarea}
                placeholder="Description *"
                value={formData.description}
                onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
                required
              />
            </div>
            <button style={styles.btnPrimary} type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "✓ Create Course"}
            </button>
          </form>
        </div>
      )}

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <p>Loading courses...</p>
      ) : courses.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No courses yet. Click "Create Course" to get started.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Thumbnail</th>
              <th style={styles.th}>Title</th>
              <th style={styles.th}>Description</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id}>
                <td style={styles.td}>
                  {course.thumbnail ? (
                    <img src={resolveUrl(course.thumbnail)} alt="thumb" style={styles.thumb} />
                  ) : (
                    <div style={styles.thumbPlaceholder}>🖼️</div>
                  )}
                  <div style={{ marginTop: "0.3rem" }}>
                    <label style={styles.uploadLabel}>
                      {uploadingId === course._id ? "⏳" : "⬆️ Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleThumbnailUpload(course._id, e.target.files[0])}
                        disabled={uploadingId === course._id}
                      />
                    </label>
                  </div>
                </td>
                <td style={{ ...styles.td, fontWeight: "700", maxWidth: "200px", color: "#111827" }}>{course.title}</td>
                <td style={{ ...styles.td, color: "#374151", maxWidth: "250px", fontSize: "0.9rem" }}>
                  {course.description?.length > 100 ? course.description.slice(0, 100) + "…" : course.description}
                </td>
                <td style={styles.td}>
                  <span style={styles.badge(course.isPublished)}>
                    {course.isPublished ? "✅ Published" : "📝 Draft"}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={styles.actions}>
                    <Link to={`/admin/courses/${course._id}`} style={styles.manageLink}>Manage →</Link>
                    <button
                      style={course.isPublished ? styles.btnWarning : styles.btnSuccess}
                      onClick={() => handleTogglePublish(course)}
                    >
                      {course.isPublished ? "⏸ Unpublish" : "▶ Publish"}
                    </button>
                    <button style={styles.btnDanger} onClick={() => handleDelete(course._id)}>🗑 Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      </div>
    </>
  );
}
