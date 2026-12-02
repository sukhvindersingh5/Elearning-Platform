import { useState, useEffect } from "react";
import api from "../../services/api";

const s = {
  wrap: { background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", padding: "1rem", margin: "0.5rem 1rem 1rem" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.8rem" },
  title: { fontSize: "0.95rem", fontWeight: "700", color: "#1e293b", margin: 0 },
  input: { padding: "0.45rem 0.7rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.88rem", width: "100%", boxSizing: "border-box", color: "#0f172a", background: "#fff", marginBottom: "0.6rem" },
  btnPrimary: { padding: "0.4rem 0.9rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" },
  btnDanger: { padding: "0.35rem 0.7rem", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "600" },
  btnSecondary: { padding: "0.35rem 0.7rem", background: "#64748b", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "600" },
  qCard: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "0.8rem", marginBottom: "0.8rem" },
  optRow: { display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" },
  radio: { cursor: "pointer" },
  badge: { display: "inline-block", padding: "0.2rem 0.6rem", borderRadius: "999px", background: "#fef3c7", color: "#b45309", fontWeight: "700", fontSize: "0.75rem" },
};

export default function ModuleQuizEditor({ courseId, moduleId }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("Module Quiz");
  const [passingScore, setPassingScore] = useState(70);
  const [questions, setQuestions] = useState([
    { questionText: "", options: ["", "", "", ""], correctOptionIndex: 0, explanation: "" },
  ]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState("");

  const loadQuiz = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/quizzes/admin/module/${moduleId}`);
      if (res.data) {
        setQuiz(res.data);
        setTitle(res.data.title);
        setPassingScore(res.data.passingScore || 70);
        setQuestions(res.data.questions || []);
      } else {
        setQuiz(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [moduleId]);

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { questionText: "", options: ["", "", "", ""], correctOptionIndex: 0, explanation: "" },
    ]);
  };

  const removeQuestion = (qIdx) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIdx));
  };

  const updateQuestionText = (qIdx, text) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIdx ? { ...q, questionText: text } : q))
    );
  };

  const updateOptionText = (qIdx, optIdx, text) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        const newOpts = [...q.options];
        newOpts[optIdx] = text;
        return { ...q, options: newOpts };
      })
    );
  };

  const setCorrectOption = (qIdx, optIdx) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIdx ? { ...q, correctOptionIndex: optIdx } : q))
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");

    // Validate
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].questionText.trim()) {
        setErr(`Question ${i + 1} text is empty`);
        setSaving(false);
        return;
      }
      for (let j = 0; j < questions[i].options.length; j++) {
        if (!questions[i].options[j].trim()) {
          setErr(`Question ${i + 1}, Option ${j + 1} is empty`);
          setSaving(false);
          return;
        }
      }
    }

    try {
      if (quiz?._id) {
        const res = await api.put(`/quizzes/${quiz._id}`, { title, passingScore, questions });
        setQuiz(res.data);
      } else {
        const res = await api.post("/quizzes", { courseId, moduleId, title, passingScore, questions });
        setQuiz(res.data);
      }
      setEditing(false);
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to save quiz");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!quiz?._id) return;
    if (!window.confirm("Delete this module quiz and all student attempts? This cannot be undone.")) return;
    setDeleting(true);
    setErr("");
    try {
      await api.delete(`/quizzes/${quiz._id}`);
      setQuiz(null);
      setTitle("Module Quiz");
      setPassingScore(70);
      setQuestions([
        { questionText: "", options: ["", "", "", ""], correctOptionIndex: 0, explanation: "" },
      ]);
      setEditing(false);
    } catch (e) {
      alert(e.response?.data?.message || "Failed to delete quiz");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return null;

  return (
    <div style={s.wrap}>
      {!editing ? (
        <div style={s.header}>
          <div>
            <span style={{ fontWeight: "700", color: "#1e293b", fontSize: "0.9rem" }}>
              📝 Module Quiz: {quiz ? quiz.title : "None configured"}
            </span>
            {quiz && (
              <span style={{ marginLeft: "0.6rem", ...s.badge }}>
                {quiz.questions?.length} Questions · Pass: {quiz.passingScore}%
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <button
              style={s.btnPrimary}
              onClick={() => {
                if (!quiz) {
                  setTitle("Module Quiz");
                  setPassingScore(70);
                  setQuestions([
                    { questionText: "", options: ["", "", "", ""], correctOptionIndex: 0, explanation: "" },
                  ]);
                }
                setEditing(true);
              }}
            >
              {quiz ? "✏️ Edit Quiz" : "＋ Create Quiz"}
            </button>
            {quiz && (
              <button
                type="button"
                style={s.btnDanger}
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "🗑 Delete Quiz"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div style={{ ...s.header, borderBottom: "1px solid #cbd5e1", paddingBottom: "0.5rem" }}>
            <h4 style={s.title}>{quiz ? "Edit Module Quiz" : "Create Module Quiz"}</h4>
            <button type="button" style={s.btnSecondary} onClick={() => setEditing(false)}>
              ✕ Cancel
            </button>
          </div>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "0.8rem" }}>
            <div style={{ flex: 2, minWidth: "200px" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: "600", color: "#475569" }}>Quiz Title *</label>
              <input
                style={s.input}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Module 1 Knowledge Check"
                required
              />
            </div>
            <div style={{ flex: 1, minWidth: "120px" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: "600", color: "#475569" }}>Passing Score (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                style={s.input}
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value))}
              />
            </div>
          </div>

          <div style={{ marginBottom: "0.8rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: "700", color: "#334155" }}>Questions</span>
              <button type="button" style={s.btnSecondary} onClick={addQuestion}>
                ＋ Add Question
              </button>
            </div>

            {questions.map((q, qIdx) => (
              <div key={qIdx} style={s.qCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                  <span style={{ fontSize: "0.82rem", fontWeight: "700", color: "#2563eb" }}>Question {qIdx + 1}</span>
                  {questions.length > 1 && (
                    <button type="button" style={{ ...s.btnDanger, padding: "0.2rem 0.5rem", fontSize: "0.75rem" }} onClick={() => removeQuestion(qIdx)}>
                      ✕ Remove
                    </button>
                  )}
                </div>

                <input
                  style={s.input}
                  placeholder="Enter question text..."
                  value={q.questionText}
                  onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                  required
                />

                <div style={{ marginTop: "0.4rem" }}>
                  <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginBottom: "0.3rem" }}>
                    Options (Select radio button for the correct answer):
                  </span>
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} style={s.optRow}>
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctOptionIndex === optIdx}
                        onChange={() => setCorrectOption(qIdx, optIdx)}
                        style={s.radio}
                        title="Mark as correct answer"
                      />
                      <input
                        style={{ ...s.input, marginBottom: 0, flex: 1 }}
                        placeholder={`Option ${optIdx + 1}`}
                        value={opt}
                        onChange={(e) => updateOptionText(qIdx, optIdx, e.target.value)}
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {err && <div style={{ color: "#ef4444", fontSize: "0.85rem", marginBottom: "0.6rem" }}>{err}</div>}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button style={s.btnPrimary} type="submit" disabled={saving || deleting}>
                {saving ? "Saving…" : "✓ Save Quiz"}
              </button>
              <button type="button" style={s.btnSecondary} onClick={() => setEditing(false)} disabled={saving || deleting}>
                Cancel
              </button>
            </div>
            {quiz?._id && (
              <button
                type="button"
                style={s.btnDanger}
                onClick={handleDelete}
                disabled={saving || deleting}
              >
                {deleting ? "Deleting…" : "🗑 Delete Quiz"}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
