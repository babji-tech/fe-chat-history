import { useState, useRef, useEffect } from "react";

// const API_URL = "http://localhost:8000/chat";
const API_URL = "https://be-chat-hostory-api.vercel.app/chat"

export default function Chat() {
  const [messages, setMessages] = useState([]); // { role: "human" | "ai", text }
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "human", text }]);
    setInput("");
    setLoading(true);

    try {
      // FastAPI `text: str` (no body model) is read from the query string
      const res = await fetch(`${API_URL}?text=${encodeURIComponent(text)}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "ai", text: data.AI }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: `Error: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const styles = {
    container: {
      display: "flex",
      flexDirection: "column",
      height: "90vh",
      maxWidth: 1000,
      margin: "20px auto",
      border: "1px solid #999",
    },
    messageArea: {
      flex: 1,
      overflowY: "auto",
      padding: 10,
      display: "flex",
      flexDirection: "column",
      gap: 8,
      borderBottom: "1px solid #999",
    },
    bubble: {
      maxWidth: "70%",
      padding: "6px 10px",
      border: "1px solid #999",
      whiteSpace: "pre-wrap",
    },
    inputArea: {
      display: "flex",
      gap: 8,
      padding: 10,
    },
    input: {
      flex: 1,
      padding: 6,
      border: "1px solid #999",
    },
    button: {
      padding: "6px 14px",
      border: "1px solid #999",
      cursor: "pointer",
    },
  };

  return (
    <div style={styles.container}>
      {/* Top section: messages */}
      <div style={styles.messageArea}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              ...styles.bubble,
              // human on the left, AI on the right
              alignSelf: m.role === "human" ? "flex-start" : "flex-end",
              textAlign: "left"
            }}
          >
            {m.role==="human" && <span>Me : </span>}
            {m.role==="ai" && <span>AI : </span>}
            {m.text}
          </div>
        ))}
        {loading && (
          <div style={{ ...styles.bubble, alignSelf: "flex-end" }}>...</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom section: input */}
      <form style={styles.inputArea} onSubmit={handleSubmit}>
        <input
          style={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message"
        />
        <button style={styles.button} type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
