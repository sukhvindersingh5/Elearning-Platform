import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import StudentQuizView from "./StudentQuizView";
import AiTutorPanel from "../../components/AiTutorPanel";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const resolveUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("/uploads")) return `${API_ORIGIN}${url}`;
  return url;
};

// Cloudinary raw URLs force attachment/download headers and lack .pdf, causing iframe to fail.
// Local /uploads/*.pdf files are served directly with application/pdf; external URLs go through proxy.
const resolvePdfUrl = (url) => {
  const resolved = resolveUrl(url);
  if (!resolved) return "";
  if (resolved.startsWith(`${API_ORIGIN}/uploads`)) {
    return resolved;
  }
  if (resolved.includes("cloudinary.com") || resolved.startsWith("http")) {
    return `${API_ORIGIN}/api/courses/proxy/pdf?url=${encodeURIComponent(resolved)}`;
  }
  return resolved;
};

// Convert YouTube watch/short URLs into embed URLs if an admin pastes a YouTube link
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

const typeIcon = { video: "📹", pdf: "📄", text: "📝" };

const s = {
  page: { maxWidth: "1400px", margin: "0 auto", padding: "1.5rem", color: "#f8fafc" },
  topBar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem",
    paddingBottom: "1rem", borderBottom: "1px solid rgba(255,255,255,0.1)",
  },
  backLink: { color: "#60a5fa", textDecoration: "none", fontSize: "0.9rem" },
  courseTitle: { fontSize: "1.5rem", fontWeight: "700", margin: "0.25rem 0 0", color: "#f8fafc" },
  progressBox: { minWidth: "240px" },
  progressText: { fontSize: "0.85rem", color: "#cbd5e1", marginBottom: "0.35rem", display: "flex", justifyContent: "space-between" },
  progressTrack: { width: "100%", height: "10px", background: "rgba(255,255,255,0.12)", borderRadius: "999px", overflow: "hidden" },
  progressFill: (pct) => ({ width: `${pct}%`, height: "100%", background: pct === 100 ? "#22c55e" : "#3b82f6", transition: "width 0.3s ease" }),

  layout: (sidebarOpen, tutorOpen) => ({
    display: "grid",
    gridTemplateColumns:
      sidebarOpen && tutorOpen
        ? "250px 1fr 370px"
        : sidebarOpen
          ? "265px 1fr"
          : tutorOpen
            ? "1fr 370px"
            : "1fr",
    gap: "1.25rem",
    alignItems: "start",
  }),
  sidebar: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px", overflow: "hidden",
  },
  moduleHeader: {
    padding: "0.75rem 1rem", background: "rgba(255,255,255,0.06)",
    borderBottom: "1px solid rgba(255,255,255,0.08)", fontWeight: "700", fontSize: "0.92rem", color: "#e2e8f0",
  },
  lessonBtn: (active) => ({
    width: "100%", textAlign: "left", padding: "0.65rem 1rem",
    background: active ? "rgba(59,130,246,0.22)" : "transparent",
    border: "none", borderBottom: "1px solid rgba(255,255,255,0.05)",
    color: active ? "#ffffff" : "#cbd5e1", cursor: "pointer",
    display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem",
    fontSize: "0.88rem",
  }),

  main: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px", padding: "1.5rem", minHeight: "420px", minWidth: 0,
  },
  lessonHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.2rem",
    paddingBottom: "0.9rem", borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  lessonTitle: { fontSize: "1.3rem", fontWeight: "700", margin: 0, color: "#f8fafc" },
  completeBtn: (done) => ({
    padding: "0.5rem 1rem", borderRadius: "8px", border: "none", cursor: "pointer",
    fontWeight: "600", fontSize: "0.88rem",
    background: done ? "#16a34a" : "#2563eb", color: "#fff",
  }),
  toggleSidebarBtn: {
    padding: "0.45rem 0.85rem", borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.06)",
    color: "#e2e8f0", cursor: "pointer", fontWeight: "600", fontSize: "0.82rem",
  },
  video: { width: "100%", maxHeight: "480px", borderRadius: "8px", background: "#000" },
  pdfFrame: { width: "100%", height: "78vh", minHeight: "620px", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", background: "#fff" },
  textBox: {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "8px", padding: "1.25rem", color: "#e2e8f0", lineHeight: 1.7,
    whiteSpace: "pre-wrap", fontSize: "0.98rem",
  },
  navRow: { display: "flex", justifyContent: "space-between", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.08)" },
  navBtn: (disabled) => ({
    padding: "0.5rem 1rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.06)", color: disabled ? "#64748b" : "#f8fafc",
    cursor: disabled ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "0.88rem",
  }),
};

export default function CoursePlayer() {
  const { courseId } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [progress, setProgress] = useState({ totalLessons: 0, completedCount: 0, progressPercent: 0 });
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeQuizModule, setActiveQuizModule] = useState(null); // { moduleId, moduleTitle }
  const [quizModuleIds, setQuizModuleIds] = useState(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEnrollment = async () => {
      setLoading(true);
      setError("");
      try {
        const [res, quizRes] = await Promise.all([
          api.get(`/enrollments/course/${courseId}`),
          api.get(`/quizzes/course/${courseId}`).catch(() => ({ data: [] })),
        ]);
        setEnrollment(res.data);
        setQuizModuleIds(new Set(quizRes.data || []));
        setCompletedIds((res.data.completedLessons || []).map((id) => id.toString()));
        setProgress({
          totalLessons: res.data.totalLessons || 0,
          completedCount: res.data.completedCount || 0,
          progressPercent: res.data.progressPercent || 0,
        });
        // Auto-select the first lesson
        const firstMod = res.data.course?.modules?.find((m) => m.lessons?.length > 0);
        if (firstMod) {
          setActiveLessonId(firstMod.lessons[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load course.");
      } finally {
        setLoading(false);
      }
    };
    fetchEnrollment();
  }, [courseId]);

  const flatLessons = useMemo(() => {
    const list = [];
    for (const mod of enrollment?.course?.modules || []) {
      for (const lesson of mod.lessons || []) {
        list.push({ ...lesson, moduleTitle: mod.title });
      }
    }
    return list;
  }, [enrollment]);

  const activeIndex = flatLessons.findIndex((l) => l._id === activeLessonId);
  const activeLesson = activeIndex >= 0 ? flatLessons[activeIndex] : null;
  const isCompleted = activeLesson ? completedIds.includes(activeLesson._id.toString()) : false;

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    setToggling(true);
    try {
      const res = await api.post(`/enrollments/${courseId}/lessons/${activeLesson._id}/toggle`);
      setCompletedIds((res.data.completedLessons || []).map((id) => id.toString()));
      setProgress({
        totalLessons: res.data.totalLessons,
        completedCount: res.data.completedCount,
        progressPercent: res.data.progressPercent,
      });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update progress.");
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={s.page}><p style={{ color: "#94a3b8" }}>Loading course player…</p></div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div style={s.page}>
          <p style={{ color: "#fca5a5" }}>{error}</p>
          <Link to="/student/courses" style={s.backLink}>← Browse Courses</Link>
        </div>
      </>
    );
  }

  const course = enrollment?.course;

  return (
    <>
      <Navbar />
      <div style={s.page}>
        {/* Top bar */}
        <div style={s.topBar}>
          <div>
            <Link to="/student" style={s.backLink}>← Back to Dashboard</Link>
            <h1 style={s.courseTitle}>{course?.title}</h1>
          </div>
          <div style={s.progressBox}>
            <div style={s.progressText}>
              <span>Progress ({progress.completedCount}/{progress.totalLessons} lessons)</span>
              <span style={{ fontWeight: "700", color: progress.progressPercent === 100 ? "#4ade80" : "#60a5fa" }}>
                {progress.progressPercent}%
              </span>
            </div>
            <div style={s.progressTrack}>
              <div style={s.progressFill(progress.progressPercent)} />
            </div>
          </div>
        </div>

        {/* Two/Three-column layout */}
        <div style={s.layout(sidebarOpen, tutorOpen)}>
          {/* Sidebar */}
          {sidebarOpen && (
            <div style={s.sidebar}>
              {(course?.modules || []).length === 0 ? (
                <div style={{ padding: "1rem", color: "#94a3b8", fontSize: "0.9rem" }}>No modules in this course yet.</div>
              ) : (
                course.modules.map((mod) => (
                  <div key={mod._id}>
                    <div style={s.moduleHeader}>📦 {mod.title}</div>
                    {(mod.lessons || []).length === 0 ? (
                      <div style={{ padding: "0.6rem 1rem", color: "#64748b", fontSize: "0.82rem" }}>No lessons</div>
                    ) : (
                      mod.lessons.map((lesson) => {
                        const done = completedIds.includes(lesson._id.toString());
                        const active = !activeQuizModule && lesson._id === activeLessonId;
                        return (
                          <button
                            key={lesson._id}
                            style={s.lessonBtn(active)}
                            onClick={() => {
                              setActiveQuizModule(null);
                              setActiveLessonId(lesson._id);
                            }}
                          >
                            <span style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                              <span>{typeIcon[lesson.type] || "📌"}</span>
                              <span>{lesson.title}</span>
                            </span>
                            <span style={{ flexShrink: 0, fontSize: "0.85rem" }}>
                              {done ? "✅" : lesson.duration > 0 ? `${lesson.duration}m` : ""}
                            </span>
                          </button>
                        );
                      })
                    )}
                    {/* Only show Module Quiz button if a quiz actually exists for this module */}
                    {quizModuleIds.has(mod._id.toString()) && (
                      <button
                        style={s.lessonBtn(activeQuizModule?.moduleId === mod._id)}
                        onClick={() => {
                          setActiveQuizModule({ moduleId: mod._id, moduleTitle: mod.title });
                        }}
                      >
                        <span style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "#f59e0b" }}>
                          <span>📝</span>
                          <span>Module Quiz</span>
                        </span>
                        <span style={{ fontSize: "0.8rem", color: "#f59e0b" }}>Test</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Main Content */}
          <div style={s.main}>
            <div style={{ marginBottom: "0.9rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <button
                type="button"
                style={s.toggleSidebarBtn}
                onClick={() => setSidebarOpen((v) => !v)}
              >
                {sidebarOpen ? "◀ Hide Course Sidebar" : "☰ Show Course Sidebar"}
              </button>
              <button
                type="button"
                style={{
                  ...s.toggleSidebarBtn,
                  background: tutorOpen ? "#4f46e5" : "rgba(99,102,241,0.18)",
                  border: "1px solid rgba(129,140,248,0.5)",
                  color: "#fff",
                }}
                onClick={() => setTutorOpen((v) => !v)}
              >
                {tutorOpen ? "✕ Close AI Tutor" : "🤖 Ask AI Tutor"}
              </button>
            </div>
            {activeQuizModule ? (
              <StudentQuizView
                moduleId={activeQuizModule.moduleId}
                moduleTitle={activeQuizModule.moduleTitle}
              />
            ) : !activeLesson ? (
              <p style={{ color: "#94a3b8" }}>Select a lesson from the sidebar to begin learning.</p>
            ) : (
              <>
                <div style={s.lessonHeader}>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginBottom: "0.25rem" }}>
                      {activeLesson.moduleTitle}
                    </div>
                    <h2 style={s.lessonTitle}>
                      {typeIcon[activeLesson.type] || ""} {activeLesson.title}
                    </h2>
                  </div>
                  <button
                    style={s.completeBtn(isCompleted)}
                    onClick={handleToggleComplete}
                    disabled={toggling}
                  >
                    {toggling ? "Updating…" : isCompleted ? "✅ Completed" : "✓ Mark as Complete"}
                  </button>
                </div>

                {/* Lesson Body */}
                {activeLesson.type === "video" && (() => {
                  const ytUrl = getYouTubeEmbedUrl(activeLesson.content);
                  return ytUrl ? (
                    <iframe
                      key={activeLesson._id}
                      src={ytUrl}
                      title={activeLesson.title}
                      style={{ width: "100%", height: "480px", border: "none", borderRadius: "8px", background: "#000" }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      key={activeLesson._id}
                      controls
                      style={s.video}
                      src={resolveUrl(activeLesson.content)}
                    >
                      Your browser does not support video playback.
                    </video>
                  );
                })()}

                {activeLesson.type === "pdf" && (
                  <div>
                    <div style={{ marginBottom: "0.75rem", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
                      <a
                        href={`${resolvePdfUrl(activeLesson.content)}#navpanes=0&view=FitH`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: "#60a5fa", fontSize: "0.88rem", textDecoration: "none" }}
                      >
                        ↗ Open PDF in New Tab
                      </a>
                    </div>
                    <iframe
                      key={activeLesson._id}
                      src={`${resolvePdfUrl(activeLesson.content)}#navpanes=0&view=FitH`}
                      title={activeLesson.title}
                      style={s.pdfFrame}
                    />
                  </div>
                )}

                {activeLesson.type === "text" && (
                  <div style={s.textBox}>{activeLesson.content}</div>
                )}

                {/* Prev / Next Navigation */}
                <div style={s.navRow}>
                  <button
                    style={s.navBtn(activeIndex <= 0)}
                    disabled={activeIndex <= 0}
                    onClick={() => setActiveLessonId(flatLessons[activeIndex - 1]._id)}
                  >
                    ← Previous Lesson
                  </button>
                  <button
                    style={s.navBtn(activeIndex >= flatLessons.length - 1)}
                    disabled={activeIndex >= flatLessons.length - 1}
                    onClick={() => setActiveLessonId(flatLessons[activeIndex + 1]._id)}
                  >
                    Next Lesson →
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Right AI Tutor Drawer */}
          {tutorOpen && (
            <AiTutorPanel
              courseId={courseId}
              courseTitle={course?.title || "Course"}
              onClose={() => setTutorOpen(false)}
            />
          )}
        </div>
      </div>
    </>
  );
}
