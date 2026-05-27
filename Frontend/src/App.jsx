import { useState, useEffect, useRef } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import Logo from "./components/Logo";

function App() {
  // ================= STATES =================
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🌙 THEME STATE (NEW)
  const [theme, setTheme] = useState("dark");

  const chatEndRef = useRef(null);

  // ================= LOAD CHATS FROM LOCAL STORAGE =================
  useEffect(() => {
    const saved = localStorage.getItem("chats");
    if (saved) setChats(JSON.parse(saved));
  }, []);

  // ================= SAVE CHATS =================
  useEffect(() => {
    localStorage.setItem("chats", JSON.stringify(chats));
  }, [chats]);

  // ================= AUTO SCROLL =================
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ================= THEME TOGGLE FUNCTION =================
  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  // ================= NEW CHAT =================
  function startNewChat() {
    if (messages.length > 0) {
      setChats((prev) => [
        ...prev,
        {
          id: Date.now(),
          messages: messages,
          title: messages[0]?.content?.slice(0, 20) || "New Chat",
        },
      ]);
    }

    setMessages([]);
    setCurrentChat(null);
  }

  // ================= OPEN CHAT =================
  function openChat(chat) {
    setMessages(chat.messages);
    setCurrentChat(chat.id);
  }

  // ================= GENERATE RESPONSE =================
  async function generateResponse() {
    if (!query.trim()) return;

    const userMessage = {
      role: "user",
      content: query,
    };

    const updatedMessages = [...messages, userMessage].slice(-50);

    setMessages(updatedMessages);
    setQuery("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/chat", {
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 800,
        messages: [
          {
            role: "system",
            content: `
You are Jarvis AI, a highly capable AI assistant like ChatGPT.

You can:
- Write clean code
- Debug issues
- Explain concepts
- Build projects

Rules:
- Always give code when needed
- Keep answers structured
      `,
          },
          ...updatedMessages,
        ],
      });

      const aiMessage = {
        role: "assistant",
        content: res.data?.content || "No response from AI",
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.log(error.response?.data || error.message);

      const errorMessage = {
        role: "assistant",
        content: "⚠️ Error: Unable to get response from AI. Please try again.",
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  // ================= UI =================
  return (
    <div
      className={`flex h-screen transition-all duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-br from-black via-slate-900 to-slate-950 text-white"
          : "bg-gray-100 text-black"
      }`}
    >
      {/* ================= SIDEBAR ================= */}
      <div
        className={`w-64 p-3 flex flex-col border-r ${
          theme === "dark"
            ? "bg-black border-white/10"
            : "bg-white border-gray-200"
        }`}
      >
        {/* THEME TOGGLE BUTTON */}
        <button
          onClick={toggleTheme}
          className="mb-3 py-2 rounded-lg bg-cyan-600 text-white font-semibold"
        >
          {theme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode"}
        </button>

        <button
          onClick={startNewChat}
          className="bg-cyan-600 py-2 rounded-lg mb-4 font-semibold text-white"
        >
          + New Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-2">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => openChat(chat)}
              className={`p-2 rounded cursor-pointer text-sm ${
                currentChat === chat.id
                  ? "bg-cyan-600 text-white"
                  : theme === "dark"
                    ? "bg-zinc-900 hover:bg-zinc-800 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-black"
              }`}
            >
              {chat.title}
            </div>
          ))}
        </div>

        {/* SIDEBAR FOOTER */}
        <div className="mt-auto pt-3 border-t border-white/10 text-center space-y-2">
          {/* LOGO + NAME */}
          <div className="flex flex-col items-center justify-center gap-1">
            <Logo />
            <span className="text-sm font-semibold text-cyan-400">JARVIS</span>
          </div>

          {/* MADE BY */}
          <p className="text-[12px] text-gray-300">
            Made by <span className="text-cyan-400">Deepanshu</span>
          </p>

          {/* POWERED BY */}
          <p className="text-[12px] text-gray-300">
            Powered by <span className="text-cyan-400">Groq AI</span>
          </p>
        </div>
      </div>

      {/* ================= MAIN CHAT AREA ================= */}
      <div className="flex-1 flex flex-col">
        {/* NAVBAR */}
        <div
          className={`p-5 border-b flex justify-between ${
            theme === "dark" ? "border-white/10" : "border-gray-300"
          }`}
        >
          {/* LOGO + NAME */}
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-xl font-bold tracking-widest text-cyan-400">
              JARVIS
            </span>
          </div>

          <div className="text-sm opacity-60">Groq Powered</div>
        </div>

        {/* CHAT AREA */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={`${msg.role}-${index}-${(msg.content || "").slice(0, 10)}`}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] px-5 py-4 rounded-2xl ${
                  msg.role === "user"
                    ? "bg-cyan-600 text-white"
                    : theme === "dark"
                      ? "bg-zinc-800 text-white"
                      : "bg-gray-200 text-black"
                }`}
              >
                <div className="text-center">
                  <ReactMarkdown
                    components={{
                      code({ inline, className, children }) {
                        const match = /language-(\w+)/.exec(className || "");

                        return !inline && match ? (
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        ) : (
                          <code className="bg-gray-800 px-1 py-0.5 rounded text-sm">
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>

                {/* COPY BUTTON */}
                {msg.role === "assistant" && (
                  <button
                    onClick={() => navigator.clipboard.writeText(msg.content)}
                    className="text-xs mt-3 opacity-60 hover:opacity-100"
                  >
                    Copy
                  </button>
                )}
              </div>
            </div>
          ))}

          <div ref={chatEndRef}></div>

          {/* LOADING */}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/10 px-5 py-4 rounded-3xl animate-pulse">
                Thinking...
              </div>
            </div>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-3">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything... (Shift + Enter for new line)"
              rows={2}
              className={`flex-1 resize-none rounded-3xl p-4 outline-none ${
                theme === "dark"
                  ? "bg-zinc-900 border border-zinc-700 text-white"
                  : "bg-white border border-gray-300 text-black"
              }`}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  generateResponse();
                }
              }}
            />

            <button
              onClick={generateResponse}
              disabled={loading}
              className="px-6 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
            >
              {loading ? "..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
