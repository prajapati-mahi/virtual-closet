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
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-xl w-full mx-auto flex flex-col px-6 py-6">
        <h1 className="text-xl font-semibold mb-4">AI Stylist</h1>

        <div className="flex-1 flex flex-col gap-3 overflow-y-auto mb-4" style={{ maxHeight: "60vh" }}>
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm ${
                m.role === "user"
                  ? "bg-neutral-100 text-neutral-950 self-end"
                  : "bg-neutral-900 border border-neutral-800 self-start"
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && <div className="text-neutral-500 text-sm self-start">Thinking...</div>}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask your stylist..."
            className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-neutral-100 text-neutral-950 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default StylistChatPage;