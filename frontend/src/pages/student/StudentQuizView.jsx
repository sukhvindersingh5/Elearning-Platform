import { useState, useEffect } from "react";
import api from "../../services/api";

const s = {
  wrap: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", padding: "1.5rem", color: "#f8fafc" },
  header: { marginBottom: "1.2rem", paddingBottom: "0.8rem", borderBottom: "1px solid rgba(255,255,255,0.1)" },
  title: { fontSize: "1.3rem", fontWeight: "700", margin: 0, color: "#f8fafc" },
  meta: { fontSize: "0.85rem", color: "#94a3b8", marginTop: "0.3rem" },
  qCard: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "1rem", marginBottom: "1rem" },
  qText: { fontSize: "1rem", fontWeight: "600", marginBottom: "0.8rem", color: "#f1f5f9" },
  optBtn: (selected) => ({
    width: "100%", textAlign: "left", padding: "0.65rem 1rem", marginBottom: "0.5rem",
    borderRadius: "6px", border: selected ? "1px solid #3b82f6" : "1px solid rgba(255,255,255,0.1)",
    background: selected ? "rgba(59,130,246,0.2)" : "rgba(255,255,255,0.02)",
    color: selected ? "#ffffff" : "#cbd5e1", cursor: "pointer", fontSize: "0.9rem",
    display: "flex", alignItems: "center", gap: "0.6rem",
  }),
  btnSubmit: { padding: "0.65rem 1.5rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "0.95rem" },
  resultCard: (passed) => ({
    background: passed ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
    border: passed ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(239,68,68,0.3)",
    borderRadius: "10px", padding: "1.2rem", marginBottom: "1.5rem", textAlign: "center",
  }),
  reviewItem: (isCorrect) => ({
    background: "rgba(255,255,255,0.03)", border: isCorrect ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(239,68,68,0.3)",
    borderRadius: "8px", padding: "1rem", marginBottom: "0.8rem", textAlign: "left",
  }),
};

export default function StudentQuizView({ moduleId, moduleTitle }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { [qId]: optIndex }
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { attempt, review }
  const [err, setErr] = useState("");

  const loadQuiz = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get(`/quizzes/module/${moduleId}`);
      setQuiz(res.data);
      if (res.data?.attempts?.length > 0) {
        // Show the latest attempt result
        setResult({ attempt: res.data.attempts[0], review: null });
      }
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedAnswers({});
    setResult(null);
    loadQuiz();
  }, [moduleId]);

  const selectOption = (qId, optIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!quiz) return;

    // Check that all questions are answered
    for (const q of quiz.questions) {
      if (selectedAnswers[q._id] === undefined) {
        alert("Please answer all questions before submitting.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const answersPayload = Object.entries(selectedAnswers).map(([qId, optIdx]) => ({
        questionId: qId,
        selectedOptionIndex: optIdx,
      }));
      const res = await api.post(`/quizzes/${quiz._id}/submit`, { answers: answersPayload });
      setResult(res.data);
    } catch (e) {
      alert(e.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: "#94a3b8" }}>Loading module quiz…</div>;
  if (!quiz) {
    return (
      <div style={s.wrap}>
        <h3 style={s.title}>📝 {moduleTitle} - Quiz</h3>
        <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>No quiz has been added to this module yet.</p>
      </div>
    );
  }

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <h2 style={s.title}>📝 {quiz.title}</h2>
        <div style={s.meta}>
          Module: {moduleTitle} · {quiz.questions?.length} Questions · Passing Mark: {quiz.passingScore}%
        </div>
      </div>

      {result && (
        <div>
          <div style={s.resultCard(result.attempt.passed)}>
            <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.4rem", color: result.attempt.passed ? "#4ade80" : "#f87171" }}>
              {result.attempt.passed ? "🎉 Quiz Passed!" : "❌ Needs Improvement"}
            </h3>
            <p style={{ margin: 0, fontSize: "1rem" }}>
              Score: <strong>{result.attempt.score} / {result.attempt.totalQuestions}</strong> ({result.attempt.percentage}%)
            </p>
            <div style={{ marginTop: "0.8rem" }}>
              <button
                style={{ ...s.btnSubmit, background: "#334155" }}
                onClick={() => {
                  setSelectedAnswers({});
                  setResult(null);
                }}
              >
                🔄 Retake Quiz
              </button>
            </div>
          </div>

          {result.review && (
            <div>
              <h4 style={{ marginBottom: "0.8rem", color: "#e2e8f0" }}>Question Review:</h4>
              {result.review.map((item, idx) => (
                <div key={item.questionId} style={s.reviewItem(item.isCorrect)}>
                  <div style={{ fontWeight: "600", marginBottom: "0.5rem" }}>
                    {idx + 1}. {item.questionText} {item.isCorrect ? "✅" : "❌"}
                  </div>
                  <div style={{ fontSize: "0.88rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    {item.options.map((opt, optIdx) => {
                      const isChosen = optIdx === item.selectedOptionIndex;
                      const isActualCorrect = optIdx === item.correctOptionIndex;
                      let color = "#94a3b8";
                      if (isActualCorrect) color = "#4ade80";
                      else if (isChosen && !isActualCorrect) color = "#f87171";

                      return (
                        <div key={optIdx} style={{ color, fontWeight: isChosen || isActualCorrect ? "600" : "normal" }}>
                          {isActualCorrect ? "✓ " : isChosen ? "✗ " : "• "} {opt}
                          {isChosen && " (Your Answer)"}
                        </div>
                      );
                    })}
                  </div>
                  {item.explanation && (
                    <div style={{ marginTop: "0.55rem", fontSize: "0.82rem", color: "#cbd5e1", background: "rgba(255,255,255,0.04)", padding: "0.45rem 0.65rem", borderRadius: "6px" }}>
                      💡 {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!result && (
        <form onSubmit={handleSubmit}>
          {quiz.questions.map((q, idx) => (
            <div key={q._id} style={s.qCard}>
              <div style={s.qText}>
                {idx + 1}. {q.questionText}
              </div>
              <div>
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswers[q._id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      style={s.optBtn(isSelected)}
                      onClick={() => selectOption(q._id, optIdx)}
                    >
                      <span style={{ width: "16px", height: "16px", borderRadius: "50%", border: isSelected ? "4px solid #3b82f6" : "2px solid #64748b", boxSizing: "border-box" }} />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button style={s.btnSubmit} type="submit" disabled={submitting}>
            {submitting ? "Evaluating…" : "Submit Quiz"}
          </button>
        </form>
      )}
    </div>
  );
}
