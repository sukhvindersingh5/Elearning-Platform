import { useState, useEffect, useRef } from "react";
import api from "../services/api";

// Render lightweight markdown (**bold**, `code`, bullets) cleanly without raw asterisks
function FormattedText({ text }) {
  const lines = String(text || "").split("\n");
  const renderInline = (line) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} style={{ color: "#ffffff" }}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={idx}
            style={{
              background: "rgba(255,255,255,0.12)",
              padding: "1px 5px",
              borderRadius: "4px",
              fontSize: "0.82em",
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} style={{ height: "0.25rem" }} />;
        if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
          return (
            <div key={i} style={{ display: "flex", gap: "0.45rem", paddingLeft: "0.25rem" }}>
              <span style={{ color: "#93c5fd" }}>•</span>
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <div key={i}>{renderInline(line)}</div>;
      })}
    </div>
  );
}

const s = {
  panel: {
    background: "rgba(15, 23, 42, 0.96)",
    border: "1px solid rgba(99, 102, 241, 0.35)",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    height: "620px",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
  },
  header: {
    padding: "0.9rem 1.1rem",
    background: "linear-gradient(135deg, rgba(79,70,229,0.28), rgba(14,165,233,0.18))",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "0.5rem",
  },
  titleWrap: { display: "flex", flexDirection: "column", gap: "0.15rem" },
  title: { margin: 0, fontSize: "1rem", fontWeight: "700", color: "#f8fafc" },
  subtitle: { fontSize: "0.75rem", color: "#93c5fd" },
  clearBtn: {
    padding: "0.3rem 0.65rem",
    fontSize: "0.75rem",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.06)",
    color: "#cbd5e1",
    cursor: "pointer",
  },
  messagesBox: {
    flex: 1,
    overflowY: "auto",
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.85rem",
  },
  emptyState: {
    textAlign: "center",
    padding: "1.5rem 0.75rem",
    color: "#94a3b8",
    fontSize: "0.88rem",
  },
  starterBtn: {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "0.55rem 0.8rem",
    marginTop: "0.5rem",
    borderRadius: "8px",
    border: "1px solid rgba(99,102,241,0.3)",
    background: "rgba(99,102,241,0.1)",
    color: "#e2e8f0",
    fontSize: "0.82rem",
    cursor: "pointer",
  },
  bubble: (isUser) => ({
    alignSelf: isUser ? "flex-end" : "flex-start",
    maxWidth: "90%",
    padding: "0.75rem 0.95rem",
    borderRadius: isUser ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
    background: isUser ? "#2563eb" : "rgba(255,255,255,0.07)",
    border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
    color: "#f8fafc",
    fontSize: "0.88rem",
    lineHeight: 1.55,
    whiteSpace: "pre-wrap",
  }),
  sourcesWrap: {
    marginTop: "0.6rem",
    paddingTop: "0.5rem",
    borderTop: "1px solid rgba(255,255,255,0.1)",
    display: "flex",
    flexWrap: "wrap",
    gap: "0.35rem",
  },
  sourcePill: {
    fontSize: "0.72rem",
    padding: "0.2rem 0.5rem",
    borderRadius: "999px",
    background: "rgba(56, 189, 248, 0.14)",
    border: "1px solid rgba(56, 189, 248, 0.3)",
    color: "#7dd3fc",
  },
  form: {
    padding: "0.75rem",
    borderTop: "1px solid rgba(255,255,255,0.1)",
    display: "flex",
    gap: "0.5rem",
    background: "rgba(255,255,255,0.03)",
  },
  input: {
    flex: 1,
    padding: "0.6rem 0.8rem",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.07)",
    color: "#f8fafc",
    fontSize: "0.88rem",
    outline: "none",
  },
  sendBtn: (disabled) => ({
    padding: "0.6rem 1rem",
    borderRadius: "8px",
    border: "none",
    background: disabled ? "#334155" : "#4f46e5",
    color: "#fff",
    fontWeight: "600",
    fontSize: "0.86rem",
    cursor: disabled ? "not-allowed" : "pointer",
  }),
};

export default function AiTutorPanel({ courseId, courseTitle, onClose }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [asking, setAsking] = useState(false);
  const [statusInfo, setStatusInfo] = useState(null);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      setLoadingHistory(true);
      setError("");
      try {
        const [chatRes, statusRes] = await Promise.all([
          api.get(`/ai-tutor/chat/${courseId}`),
          api.get(`/ai-tutor/status/${courseId}`),
        ]);
        setMessages(chatRes.data || []);
        setStatusInfo(statusRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load AI Tutor.");
      } finally {
        setLoadingHistory(false);
      }
    };
    load();
  }, [courseId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, asking]);

  const sendQuestion = async (qText) => {
    const trimmed = (qText || question).trim();
    if (!trimmed || asking) return;

    setError("");
    setAsking(true);
    setQuestion("");

    // Optimistic user message
    const tempUser = { role: "user", content: trimmed, sources: [] };
    setMessages((prev) => [...prev, tempUser]);

    try {
      const res = await api.post(`/ai-tutor/ask/${courseId}`, { question: trimmed });
      setMessages(res.data.messages || []);
      const statusRes = await api.get(`/ai-tutor/status/${courseId}`);
      setStatusInfo(statusRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "AI Tutor failed to answer.");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setAsking(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Clear your AI Tutor conversation for this course?")) return;
    try {
      await api.delete(`/ai-tutor/chat/${courseId}`);
      setMessages([]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear chat.");
    }
  };

  const starterQuestions = [
    `What are the key topics covered in ${courseTitle}?`,
    "Summarize the core concepts from Module 1.",
    "Give me practical tips and common pitfalls to avoid.",
  ];

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <div style={s.titleWrap}>
          <h3 style={s.title}>🤖 Course AI Tutor</h3>
          <span style={s.subtitle}>
            Scoped to: {courseTitle}
            {statusInfo?.indexed ? ` · ${statusInfo.chunkCount} chunks indexed` : " · Auto-indexes on 1st question"}
          </span>
        </div>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          {messages.length > 0 && (
            <button type="button" style={s.clearBtn} onClick={handleClear}>
              Clear
            </button>
          )}
          {onClose && (
            <button type="button" style={s.clearBtn} onClick={onClose}>
              ✕
            </button>
          )}
        </div>
      </div>

      <div style={s.messagesBox}>
        {loadingHistory ? (
          <div style={{ color: "#94a3b8", fontSize: "0.86rem" }}>Loading conversation…</div>
        ) : messages.length === 0 ? (
          <div style={s.emptyState}>
            <div style={{ fontSize: "1.8rem", marginBottom: "0.4rem" }}>🧠</div>
            <div style={{ fontWeight: "600", color: "#e2e8f0", marginBottom: "0.3rem" }}>
              Ask anything about {courseTitle}
            </div>
            <div>Answers are retrieved directly from this course&apos;s PDFs and text lessons.</div>
            <div style={{ marginTop: "0.9rem" }}>
              {starterQuestions.map((sq) => (
                <button key={sq} type="button" style={s.starterBtn} onClick={() => sendQuestion(sq)}>
                  💬 {sq}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={msg._id || idx} style={s.bubble(msg.role === "user")}>
              {msg.role === "assistant" ? <FormattedText text={msg.content} /> : <div>{msg.content}</div>}
              {msg.role === "assistant" && Array.isArray(msg.sources) && msg.sources.length > 0 && (
                <div style={s.sourcesWrap}>
                  {msg.sources.map((src, sIdx) => (
                    <span key={sIdx} style={s.sourcePill} title={src.snippet}>
                      📄 {src.moduleTitle}: {src.lessonTitle}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {asking && (
          <div style={s.bubble(false)}>
            ⏳ Searching course PDFs &amp; notes…
          </div>
        )}
        {error && (
          <div style={{ color: "#fca5a5", fontSize: "0.82rem", padding: "0.5rem", background: "rgba(220,38,38,0.15)", borderRadius: "6px" }}>
            ⚠ {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        style={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion();
        }}
      >
        <input
          style={s.input}
          placeholder="Ask a question about this course..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={asking}
        />
        <button type="submit" style={s.sendBtn(asking || !question.trim())} disabled={asking || !question.trim()}>
          {asking ? "…" : "Ask →"}
        </button>
      </form>
    </div>
  );
}
