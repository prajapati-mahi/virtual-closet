import { useState, useRef, useEffect } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function StylistChatPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! Ask me things like \"what should I wear today\" or \"suggest an outfit for an interview.\"" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = input;
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await api.post("/outfits/chat", { message: userMessage });
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", text: "Sorry, something went wrong." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }} className="flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-xl w-full mx-auto flex flex-col px-6 py-6">
        <h1 className="font-display text-2xl mb-4">AI Stylist</h1>

        <div className="flex-1 flex flex-col gap-3 overflow-y-auto mb-4" style={{ maxHeight: "60vh" }}>
          {messages.map((m, i) => (
            <div
              key={i}
              className="max-w-[80%] px-4 py-2.5 rounded text-sm"
              style={
                m.role === "user"
                  ? { backgroundColor: "var(--color-indigo)", color: "var(--color-card)", alignSelf: "flex-end" }
                  : { backgroundColor: "var(--color-card)", border: "1px solid var(--color-stitch)", alignSelf: "flex-start" }
              }
            >
              {m.text}
            </div>
          ))}
          {loading && <div className="text-sm opacity-50 self-start font-mono">Thinking...</div>}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask your stylist..."
            className="input-field flex-1"
          />
          <button onClick={handleSend} disabled={loading} className="btn-primary">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default StylistChatPage;