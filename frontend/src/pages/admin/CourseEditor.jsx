import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import ModuleQuizEditor from "./ModuleQuizEditor";

// ─── Shared style tokens ──────────────────────────────────────────────────────
const s = {
  page: { background: "#fff", minHeight: "100vh" },
  container: { padding: "2rem", maxWidth: "900px", margin: "0 auto" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" },
  backLink: { color: "#2563eb", textDecoration: "none", fontSize: "0.9rem" },
  pageTitle: { fontSize: "1.6rem", fontWeight: "700", margin: "0.4rem 0 0", color: "#111827" },
  moduleCount: { fontSize: "0.85rem", color: "#6b7280", marginTop: "0.3rem" },

  // Module card — always white bg, explicit text colors
  moduleCard: { background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "10px", marginBottom: "1.2rem", overflow: "hidden" },
  moduleHeader: { background: "#f3f4f6", padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e5e7eb" },
  moduleTitle: { fontWeight: "700", fontSize: "1rem", color: "#111827" },
  lessonRow: { padding: "0.6rem 1rem", borderBottom: "1px solid #f5f5f5", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#ffffff" },
  lessonTitle: { fontSize: "0.9rem", color: "#1f2937", fontWeight: "500" },
  noLessons: { padding: "0.6rem 1rem", color: "#6b7280", fontSize: "0.88rem", fontStyle: "italic", background: "#ffffff" },

  // Forms — always white bg + dark text
  form: { background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "1rem 1.2rem", margin: "0.5rem 1rem 1rem" },
  input: { padding: "0.45rem 0.7rem", border: "1px solid #d1d5db", borderRadius: "5px", fontSize: "0.9rem", width: "100%", boxSizing: "border-box", color: "#111827", background: "#ffffff" },
  select: { padding: "0.45rem 0.7rem", border: "1px solid #d1d5db", borderRadius: "5px", fontSize: "0.9rem", width: "100%", boxSizing: "border-box", color: "#111827", background: "#ffffff" },
  textarea: { padding: "0.45rem 0.7rem", border: "1px solid #d1d5db", borderRadius: "5px", fontSize: "0.9rem", width: "100%", boxSizing: "border-box", minHeight: "80px", resize: "vertical", color: "#111827", background: "#ffffff" },
  label: { display: "block", fontSize: "0.82rem", fontWeight: "600", color: "#374151", marginBottom: "0.25rem" },
  formRow: { marginBottom: "0.7rem" },

  addModuleSection: { background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "1.2rem", marginTop: "1.5rem" },
  addModuleLabel: { fontWeight: "700", marginBottom: "0.7rem", color: "#111827", fontSize: "1rem" },

  // Buttons
  btnPrimary:   { padding: "0.45rem 1rem",  background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.9rem" },
  btnDanger:    { padding: "0.35rem 0.75rem", background: "#dc2626", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" },
  btnSecondary: { padding: "0.35rem 0.75rem", background: "#6b7280", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" },
  btnSuccess:   { padding: "0.35rem 0.75rem", background: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" },
  uploadLabel:  { padding: "0.35rem 0.75rem", background: "#7c3aed", color: "#fff", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600", whiteSpace: "nowrap" },

  error: { color: "#dc2626", fontSize: "0.85rem", marginTop: "0.3rem" },

  typeBadge: (type) => {
    const map = {
      video: { bg: "#dbeafe", color: "#1d4ed8" },
      pdf:   { bg: "#fee2e2", color: "#b91c1c" },
      text:  { bg: "#dcfce7", color: "#15803d" },
    };
    const m = map[type] || { bg: "#f3f4f6", color: "#374151" };
    return { display: "inline-block", padding: "0.15rem 0.6rem", background: m.bg, color: m.color, borderRadius: "20px", fontSize: "0.78rem", fontWeight: "700" };
  },
};

const typeLabel = { video: "📹 Video", pdf: "📄 PDF", text: "📝 Text" };

// ─── LessonForm ───────────────────────────────────────────────────────────────
function LessonForm({ courseId, moduleId, onClose, onDone, initial, insertIndex = null, insertBanner = "" }) {
  const editing = !!initial;
  const [title, setTitle]       = useState(initial?.title    || "");
  const [type, setType]         = useState(initial?.type     || "video");
  const [content, setContent]   = useState(initial?.content  || "");
  const [duration, setDuration] = useState(initial?.duration || 0);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post(`/courses/${courseId}/modules/${moduleId}/lessons/upload`, fd);
      setContent(res.data.url);
    } catch (e) {
      setErr(e.response?.data?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) { setErr("Content is required."); return; }
    setSubmitting(true);
    setErr("");
    try {
      const payload = { title, type, content, duration: type === "video" ? Number(duration) : 0 };
      if (!editing && insertIndex !== null && insertIndex !== undefined) {
        payload.insertIndex = insertIndex;
      }
      let res;
      if (editing) {
        res = await api.put(`/courses/${courseId}/modules/${moduleId}/lessons/${initial._id}`, payload);
      } else {
        res = await api.post(`/courses/${courseId}/modules/${moduleId}/lessons`, payload);
      }
      onDone(res.data); // res.data = full updated course
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to save lesson.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={s.form}>
      {insertBanner && (
        <div style={{ fontSize: "0.82rem", fontWeight: "700", color: "#1d4ed8", background: "#dbeafe", padding: "0.4rem 0.7rem", borderRadius: "6px", marginBottom: "0.75rem" }}>
          ↕ {insertBanner}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div style={s.formRow}>
          <label style={s.label}>Lesson Title *</label>
          <input style={s.input} value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Enter lesson title" />
        </div>
        <div style={s.formRow}>
          <label style={s.label}>Type *</label>
          <select style={s.select} value={type} onChange={(e) => { setType(e.target.value); setContent(""); }}>
            <option value="video">📹 Video</option>
            <option value="pdf">📄 PDF</option>
            <option value="text">📝 Text</option>
          </select>
        </div>
        {type === "video" && (
          <div style={s.formRow}>
            <label style={s.label}>Duration (minutes)</label>
            <input style={s.input} type="number" min="0" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
        )}
        <div style={s.formRow}>
          <label style={s.label}>{type === "text" ? "Content (Text) *" : "File / URL *"}</label>
          {type === "text" ? (
            <textarea style={s.textarea} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Enter lesson text content..." required />
          ) : (
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
              <input
                style={{ ...s.input, flex: 1 }}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={type === "video" ? "Paste video URL or upload file →" : "Paste PDF URL or upload file →"}
              />
              <label style={s.uploadLabel}>
                {uploading ? "⏳ Uploading..." : "⬆️ Upload File"}
                <input
                  type="file"
                  style={{ display: "none" }}
                  disabled={uploading}
                  accept={type === "video" ? "video/*" : "application/pdf"}
                  onChange={(e) => handleFileUpload(e.target.files[0])}
                />
              </label>
            </div>
          )}
          {content && type !== "text" && (
            <div style={{ marginTop: "0.4rem", fontSize: "0.78rem", color: "#16a34a" }}>
              ✅ {content.length > 60 ? content.slice(0, 60) + "…" : content}
            </div>
          )}
        </div>
        {err && <div style={s.error}>{err}</div>}
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
          <button style={s.btnPrimary} type="submit" disabled={submitting || uploading}>
            {submitting ? "Saving..." : (editing ? "✓ Update Lesson" : "✓ Add Lesson")}
          </button>
          <button style={s.btnSecondary} type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

// ─── ModuleCard ───────────────────────────────────────────────────────────────
function ModuleCard({ module, courseId, onModuleUpdated, onModuleDeleted }) {
  const [editing, setEditing]           = useState(false);
  const [moduleTitle, setModuleTitle]   = useState(module.title);
  const [savingTitle, setSavingTitle]   = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [insertBeforeIdx, setInsertBeforeIdx] = useState(null);
  const [editingLesson, setEditingLesson] = useState(null);
  const [movingId, setMovingId] = useState(null);
  const [lessons, setLessons]           = useState(module.lessons || []);

  const saveModuleTitle = async () => {
    setSavingTitle(true);
    try {
      const res = await api.put(`/courses/${courseId}/modules/${module._id}`, { title: moduleTitle });
      onModuleUpdated(res.data); // full course — parent re-fetches
      setEditing(false);
    } catch (e) {
      alert(e.response?.data?.message || "Failed to update module.");
    } finally {
      setSavingTitle(false);
    }
  };

  const deleteModule = async () => {
    if (!window.confirm("Delete this module and all its lessons?")) return;
    try {
      await api.delete(`/courses/${courseId}/modules/${module._id}`);
      onModuleDeleted(module._id);
    } catch (e) {
      alert(e.response?.data?.message || "Failed to delete module.");
    }
  };

  // res.data from lesson endpoints = full updated course object
  const extractLessons = (courseData) => {
    const mod = courseData?.modules?.find((m) => m._id === module._id);
    return mod?.lessons || [];
  };

  const handleLessonSaved = (courseData) => {
    setLessons(extractLessons(courseData));
    setShowAddLesson(false);
    setInsertBeforeIdx(null);
    setEditingLesson(null);
  };

  const moveLesson = async (lessonId, direction) => {
    setMovingId(lessonId);
    try {
      const res = await api.put(`/courses/${courseId}/modules/${module._id}/lessons/${lessonId}/move`, { direction });
      setLessons(extractLessons(res.data));
    } catch (e) {
      alert(e.response?.data?.message || "Failed to move lesson.");
    } finally {
      setMovingId(null);
    }
  };

  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      const res = await api.delete(`/courses/${courseId}/modules/${module._id}/lessons/${lessonId}`);
      setLessons(extractLessons(res.data));
    } catch (e) {
      alert(e.response?.data?.message || "Failed to delete lesson.");
    }
  };

  return (
    <div style={s.moduleCard}>
      {/* Module header */}
      <div style={s.moduleHeader}>
        {editing ? (
          <div style={{ display: "flex", gap: "0.5rem", flex: 1, alignItems: "center" }}>
            <input
              style={{ ...s.input, flex: 1 }}
              value={moduleTitle}
              onChange={(e) => setModuleTitle(e.target.value)}
              autoFocus
            />
            <button style={s.btnSuccess} onClick={saveModuleTitle} disabled={savingTitle}>
              {savingTitle ? "…" : "✓"}
            </button>
            <button style={s.btnSecondary} onClick={() => { setEditing(false); setModuleTitle(module.title); }}>✕</button>
          </div>
        ) : (
          <span style={s.moduleTitle}>📦 {module.title}</span>
        )}
        <div style={{ display: "flex", gap: "0.4rem", marginLeft: "0.5rem", flexShrink: 0 }}>
          {!editing && (
            <button style={s.btnSecondary} onClick={() => setEditing(true)}>✏️ Edit</button>
          )}
          <button style={s.btnDanger} onClick={deleteModule}>🗑</button>
        </div>
      </div>

      {/* Lessons */}
      {lessons.length === 0 && (
        <div style={s.noLessons}>No lessons yet — add one below.</div>
      )}
      {lessons.map((lesson, idx) => (
        <div key={lesson._id}>
          {insertBeforeIdx === idx && (
            <LessonForm
              courseId={courseId}
              moduleId={module._id}
              insertIndex={idx}
              insertBanner={`Inserting new lesson before #${idx + 1}: "${lesson.title}"`}
              onClose={() => setInsertBeforeIdx(null)}
              onDone={handleLessonSaved}
            />
          )}
          <div style={s.lessonRow}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: "700", color: "#6b7280", minWidth: "20px" }}>
                {idx + 1}.
              </span>
              <span style={s.typeBadge(lesson.type)}>{typeLabel[lesson.type] || lesson.type}</span>
              <span style={s.lessonTitle}>{lesson.title}</span>
              {lesson.type === "video" && lesson.duration > 0 && (
                <span style={{ fontSize: "0.78rem", color: "#6b7280" }}>⏱ {lesson.duration}m</span>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.3rem", flexShrink: 0, flexWrap: "wrap" }}>
              <button
                type="button"
                style={{ ...s.btnPrimary, padding: "0.35rem 0.65rem", fontSize: "0.78rem", background: "#0ea5e9" }}
                title={`Insert new lesson before "${lesson.title}"`}
                onClick={() => {
                  setEditingLesson(null);
                  setShowAddLesson(false);
                  setInsertBeforeIdx(insertBeforeIdx === idx ? null : idx);
                }}
              >
                ＋ Before
              </button>
              <button
                type="button"
                style={{ ...s.btnSecondary, padding: "0.35rem 0.55rem", opacity: idx === 0 ? 0.45 : 1 }}
                disabled={idx === 0 || movingId === lesson._id}
                title="Move Up"
                onClick={() => moveLesson(lesson._id, "up")}
              >
                ⬆
              </button>
              <button
                type="button"
                style={{ ...s.btnSecondary, padding: "0.35rem 0.55rem", opacity: idx === lessons.length - 1 ? 0.45 : 1 }}
                disabled={idx === lessons.length - 1 || movingId === lesson._id}
                title="Move Down"
                onClick={() => moveLesson(lesson._id, "down")}
              >
                ⬇
              </button>
              <button
                type="button"
                style={s.btnSecondary}
                onClick={() => {
                  setInsertBeforeIdx(null);
                  setEditingLesson(editingLesson === lesson._id ? null : lesson._id);
                }}
              >
                ✏️ Edit
              </button>
              <button type="button" style={s.btnDanger} onClick={() => deleteLesson(lesson._id)}>🗑</button>
            </div>
          </div>
          {editingLesson === lesson._id && (
            <LessonForm
              courseId={courseId}
              moduleId={module._id}
              initial={lesson}
              onClose={() => setEditingLesson(null)}
              onDone={handleLessonSaved}
            />
          )}
        </div>
      ))}

      {/* Add lesson */}
      <div style={{ padding: "0.6rem 1rem", background: "#ffffff" }}>
        {!showAddLesson && (
          <button
            type="button"
            style={s.btnPrimary}
            onClick={() => {
              setInsertBeforeIdx(null);
              setEditingLesson(null);
              setShowAddLesson(true);
            }}
          >
            ＋ Add Lesson {lessons.length > 0 ? "(at End)" : ""}
          </button>
        )}
      </div>
      {showAddLesson && (
        <LessonForm
          courseId={courseId}
          moduleId={module._id}
          onClose={() => setShowAddLesson(false)}
          onDone={handleLessonSaved}
        />
      )}

      {/* Module Quiz */}
      <ModuleQuizEditor courseId={courseId} moduleId={module._id} />
    </div>
  );
}

// ─── CourseEditor (main) ──────────────────────────────────────────────────────
export default function CourseEditor() {
  const { courseId } = useParams();
  const [course, setCourse]           = useState(null);
  const [modules, setModules]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState("");
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [addingModule, setAddingModule]     = useState(false);
  const [moduleError, setModuleError]       = useState("");
  const [aiStatus, setAiStatus]             = useState(null);
  const [indexingAi, setIndexingAi]         = useState(false);
  const [aiMsg, setAiMsg]                   = useState("");

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true);
      setError("");
      try {
        const [res, statusRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get(`/ai-tutor/status/${courseId}`).catch(() => ({ data: null })),
        ]);
        setCourse(res.data);
        setModules(res.data.modules || []);
        setAiStatus(statusRes.data);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load course.");
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  const handleIndexAiTutor = async () => {
    setIndexingAi(true);
    setAiMsg("");
    try {
      const res = await api.post(`/ai-tutor/index/${courseId}`);
      setAiMsg(`✅ ${res.data.message} (${res.data.mode})`);
      const statusRes = await api.get(`/ai-tutor/status/${courseId}`);
      setAiStatus(statusRes.data);
    } catch (e) {
      setAiMsg(`⚠ ${e.response?.data?.message || "Failed to index course"}`);
    } finally {
      setIndexingAi(false);
    }
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    if (!newModuleTitle.trim()) return;
    setAddingModule(true);
    setModuleError("");
    try {
      await api.post(`/courses/${courseId}/modules`, { title: newModuleTitle });
      // Always re-fetch the full course so IDs are correct
      const refreshed = await api.get(`/courses/${courseId}`);
      setCourse(refreshed.data);
      setModules(refreshed.data.modules || []);
      setNewModuleTitle("");
    } catch (e) {
      setModuleError(e.response?.data?.message || "Failed to add module.");
    } finally {
      setAddingModule(false);
    }
  };

  const handleModuleUpdated = async () => {
    try {
      const res = await api.get(`/courses/${courseId}`);
      setModules(res.data.modules || []);
    } catch {}
  };

  const handleModuleDeleted = (moduleId) => {
    setModules((prev) => prev.filter((m) => m._id !== moduleId));
  };

  if (loading) return <><Navbar /><div style={{ padding: "2rem", color: "#111827" }}>Loading course...</div></>;
  if (error)   return <><Navbar /><div style={{ padding: "2rem", color: "#dc2626" }}>{error}</div></>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.container}>
        {/* Page header */}
        <div style={s.header}>
          <div>
            <Link to="/admin/courses" style={s.backLink}>← Back to Courses</Link>
            <h1 style={s.pageTitle}>✏️ {course?.title}</h1>
          </div>
          <span style={s.moduleCount}>{modules.length} module{modules.length !== 1 ? "s" : ""}</span>
        </div>

        {/* AI Tutor Knowledge Base Indexing Bar */}
        <div style={{
          background: "#eef2ff",
          border: "1px solid #c7d2fe",
          borderRadius: "10px",
          padding: "0.9rem 1.1rem",
          marginBottom: "1.4rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.8rem",
        }}>
          <div>
            <div style={{ fontWeight: "700", color: "#1e1b4b", fontSize: "0.95rem" }}>
              🤖 AI Tutor Knowledge Index
            </div>
            <div style={{ fontSize: "0.82rem", color: "#4338ca", marginTop: "0.15rem" }}>
              {aiStatus?.indexed
                ? `${aiStatus.chunkCount} chunks indexed · ${aiStatus.hasGeminiKey ? "Gemini AI & Vector Search active" : "Ready for AI Tutor queries"}`
                : "Not indexed yet — click Sync to extract PDF & text lessons for the AI Tutor."}
            </div>
            {aiMsg && (
              <div style={{ fontSize: "0.82rem", color: "#111827", marginTop: "0.3rem", fontWeight: "600" }}>
                {aiMsg}
              </div>
            )}
          </div>
          <button
            type="button"
            style={{ ...s.btnPrimary, background: "#4f46e5" }}
            onClick={handleIndexAiTutor}
            disabled={indexingAi}
          >
            {indexingAi ? "⏳ Indexing PDFs & Notes…" : "🔄 Sync AI Tutor Index"}
          </button>
        </div>

        {/* Module list */}
        {modules.length === 0 && (
          <p style={{ color: "#6b7280" }}>No modules yet. Add one below.</p>
        )}
        {modules.map((mod) => (
          <ModuleCard
            key={mod._id}
            module={mod}
            courseId={courseId}
            onModuleUpdated={handleModuleUpdated}
            onModuleDeleted={handleModuleDeleted}
          />
        ))}

        {/* Add module form */}
        <div style={s.addModuleSection}>
          <div style={s.addModuleLabel}>＋ Add New Module</div>
          <form onSubmit={handleAddModule} style={{ display: "flex", gap: "0.5rem" }}>
            <input
              style={{ ...s.input, flex: 1 }}
              placeholder="Module title (e.g. Week 1: Introduction)"
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
              required
            />
            <button style={s.btnPrimary} type="submit" disabled={addingModule}>
              {addingModule ? "Adding…" : "Add Module"}
            </button>
          </form>
          {moduleError && <div style={{ ...s.error, marginTop: "0.5rem" }}>{moduleError}</div>}
        </div>
      </div>
    </div>
  );
}
