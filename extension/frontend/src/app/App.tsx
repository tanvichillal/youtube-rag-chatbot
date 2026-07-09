import { useState, useRef, useEffect } from "react";
import { PROMPTS } from "../lib/prompts";

import {
  Home,
  History,
  FileText,
  Settings,
  Send,
  Mic,
  Sparkles,
  List,
  HelpCircle,
  PenLine,
  AlignLeft,
  Github,
  ChevronDown,
  Globe,
  Moon,
  Sun,
  Zap,
  ArrowLeft,
  Link,
  X,
  Loader,
} from "lucide-react";

type Tab = "home" | "history" | "notes" | "settings";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
  time: string;
}

interface Theme {
  bg: string;
  cardBg: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderColor: string;
  inputBg: string;
  outerBg: string;
  dark: boolean;
}

const MOCK_MESSAGES: Message[] = [
  {
    id: 1,
    role: "ai",
    text: "Hello! I've loaded the transcript for this video. Ask me anything about it — summaries, explanations, key insights, or quiz questions.",
    time: "2:41 PM",
  },
  {
    id: 2,
    role: "user",
    text: "What are the main topics covered in this video?",
    time: "2:42 PM",
  },
  {
    id: 3,
    role: "ai",
    text: "The video covers three core topics:\n\n1. **AI fundamentals** — How large language models work at a high level\n2. **Prompt engineering** — Techniques to get better outputs from AI\n3. **Real-world use cases** — Practical examples across industries like healthcare and finance",
    time: "2:42 PM",
  },
];

const QUICK_ACTIONS = [
  { label: "Summarize", icon: AlignLeft },
  { label: "Explain", icon: Sparkles },
  { label: "Key Points", icon: List },
  { label: "Quiz Me", icon: HelpCircle },
  { label: "Notes", icon: PenLine },
];

const HISTORY_ITEMS = [
  { id: 1, title: "The Future of Artificial Intelligence", channel: "TED", date: "Today", messages: 6 },
  { id: 2, title: "React 19 — What's New and How to Upgrade", channel: "Theo — t3.gg", date: "Yesterday", messages: 12 },
  { id: 3, title: "How to Build Wealth in Your 20s", channel: "Graham Stephan", date: "Jul 5", messages: 4 },
  { id: 4, title: "Designing with AI: Figma's New Features", channel: "Figma", date: "Jul 3", messages: 9 },
];

const NOTES = [
  {
    id: 1,
    title: "AI Fundamentals Summary",
    source: "The Future of Artificial Intelligence",
    date: "Today",
    preview: "LLMs work by predicting the next token in a sequence. Training involves massive datasets and RLHF...",
  },
  {
    id: 2,
    title: "React 19 Key Changes",
    source: "React 19 — What's New",
    date: "Yesterday",
    preview: "Server components are now stable. useFormStatus and useOptimistic are new hooks in the standard library...",
  },
];

function renderMarkdown(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold" style={{ color: "#fff" }}>
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function makeTheme(dark: boolean): Theme {
  return {
    dark,
    bg: dark ? "#0F172A" : "#F1F5F9",
    cardBg: dark ? "#1E293B" : "#FFFFFF",
    textPrimary: dark ? "#FFFFFF" : "#0F172A",
    textSecondary: dark ? "#94A3B8" : "#64748B",
    textMuted: dark ? "#475569" : "#94A3B8",
    borderColor: dark ? "rgba(124,58,237,0.15)" : "rgba(124,58,237,0.2)",
    inputBg: dark ? "#1E293B" : "#FFFFFF",
    outerBg: dark ? "#070E1E" : "#E2E8F0",
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState("English");
  const [darkTheme, setDarkTheme] = useState(true);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoLoaded, setVideoLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const theme = makeTheme(darkTheme);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);


  async function loadVideo(url: string) {
  try {
     console.log("Loading video...");
    const response = await fetch("http://127.0.0.1:8000/load_video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: url,
        language: "en",
      }),
    });

    const data = await response.json();

if (!response.ok) {
    throw new Error(data.message);
}

console.log("Video Loaded!");

    console.log(data);
  } catch (err) {
    console.error(err);
  }
}

const promptMap: Record<string, string> = {
  Summarize:
    "Summarize this YouTube video in 8-10 concise bullet points.",

  Explain:
    "Explain the concepts discussed in this video in simple language.",

  "Key Points":
    "List the five most important takeaways from this video.",

  "Quiz Me":
    "Generate 10 multiple-choice questions based on this transcript. Give four options and then provide the correct answer after each question.",

  Notes:
    "Create detailed study notes from this transcript using headings and bullet points."
};

function handleQuickAction(label: string) {
  handleSend(promptMap[label] || label);
}

  async function handleSend(text?: string) {
    const msg = text ?? inputValue;
    if (!msg.trim()) return;
    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);
    try {

    const response = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            question: msg,
        }),
    });

    const data = await response.json();

    setIsTyping(false);

    const aiMsg: Message = {
        id: Date.now() + 1,
        role: "ai",
        text: data.answer,
        time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        }),
    };

    setMessages((prev) => [...prev, aiMsg]);

} catch (error) {

    setIsTyping(false);

    const aiMsg: Message = {
        id: Date.now() + 1,
        role: "ai",
        text: "Unable to connect to TubeChat AI backend.",
        time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        }),
    };

    setMessages((prev) => [...prev, aiMsg]);

}
  }


  return (
    <div
      className="flex items-center justify-center min-h-screen"
      style={{ background: theme.outerBg, fontFamily: "'Inter', sans-serif", transition: "background 0.35s" }}
    >
      <div
        className="relative flex flex-col overflow-hidden"
        style={{
          width: 380,
          height: 600,
          background: theme.bg,
          borderRadius: 16,
          boxShadow: "0 0 0 1px rgba(124,58,237,0.2), 0 32px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.08)",
          transition: "background 0.35s",
        }}
      >
        {/* Ambient glow */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: -60,
            left: "50%",
            transform: "translateX(-50%)",
            width: 300,
            height: 160,
            background: "radial-gradient(ellipse, rgba(124,58,237,0.18) 0%, transparent 70%)",
            zIndex: 0,
          }}
        />

        <div className="relative flex flex-col flex-1 overflow-hidden" style={{ zIndex: 1 }}>
          {activeTab === "home" && (
            <HomeTab
              messages={messages}
              isTyping={isTyping}
              loadVideo = {loadVideo}
              inputValue={inputValue}
              setInputValue={setInputValue}
              onSend={handleSend}
              onQuickAction={handleQuickAction}
              messagesEndRef={messagesEndRef}
              inputRef={inputRef}
              theme={theme}
              videoUrl={videoUrl}
              setVideoUrl={setVideoUrl}
              videoLoaded={videoLoaded}
              setVideoLoaded={setVideoLoaded}
            />
          )}
          {activeTab === "history" && <HistoryTab theme={theme} />}
          {activeTab === "notes" && <NotesTab theme={theme} />}
          {activeTab === "settings" && (
            <SettingsTab
              language={language}
              setLanguage={setLanguage}
              darkTheme={darkTheme}
              setDarkTheme={setDarkTheme}
              showLangDropdown={showLangDropdown}
              setShowLangDropdown={setShowLangDropdown}
              theme={theme}
            />
          )}

          <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} theme={theme} />
        </div>
      </div>
    </div>
  );
}

/* ── Home Tab ── */
function HomeTab({
  messages, isTyping, loadVideo, inputValue, setInputValue, onSend, onQuickAction,
  messagesEndRef, inputRef, theme, videoUrl, setVideoUrl, videoLoaded, setVideoLoaded,
}: {
  messages: Message[];
  isTyping: boolean;
  inputValue: string;
  setInputValue: (v: string) => void;
  onSend: (text?: string) => void;
  onQuickAction: (label: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  loadVideo: (url: string) => Promise<void>;
  inputRef: React.RefObject<HTMLInputElement>;
  theme: Theme;
  videoUrl: string;
  setVideoUrl: (v: string) => void;
  videoLoaded: boolean;
  setVideoLoaded: (v: boolean) => void;
}) {
  const [urlInput, setUrlInput] = useState(videoUrl);
  const [loading, setLoading] = useState(false);
  const [urlError, setUrlError] = useState(false);

  function isValidYouTubeUrl(url: string) {
    return /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/.test(url);
  }

  async function handleLoadVideo() {
  if (!isValidYouTubeUrl(urlInput)) {
    setUrlError(true);
    setTimeout(() => setUrlError(false), 2000);
    return;
  }

  setLoading(true);
  setVideoLoaded(false);

  try {

    await loadVideo(urlInput);

    setVideoUrl(urlInput);
    setVideoLoaded(true);

  } catch (err) {

    console.error(err);
    alert("Unable to load video.");

  } finally {

    setLoading(false);

  }
}

  const headerBorder = theme.dark ? "rgba(124,58,237,0.12)" : "rgba(124,58,237,0.15)";
  const headerBg = theme.dark ? "rgba(15,23,42,0.95)" : "rgba(241,245,249,0.95)";

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <header
        className="flex-shrink-0 px-4 pt-4 pb-3"
        style={{ borderBottom: `1px solid ${headerBorder}`, background: headerBg, backdropFilter: "blur(12px)", transition: "background 0.35s" }}
      >
        <div className="flex items-center gap-2 mb-1">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 32, height: 32, background: "linear-gradient(135deg, #7C3AED, #3B82F6)", boxShadow: "0 0 12px rgba(124,58,237,0.5)" }}
          >
            <Sparkles size={16} color="white" />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: theme.textPrimary, letterSpacing: "-0.5px", transition: "color 0.35s" }}>
            TubeChat{" "}
            <span style={{ background: "linear-gradient(90deg,#7C3AED,#3B82F6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              AI
            </span>
          </h1>
          <div
            className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded-full"
            style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}
          >
            <div className="rounded-full" style={{ width: 6, height: 6, background: "#A78BFA", boxShadow: "0 0 4px #7C3AED" }} />
            <span style={{ fontSize: 11, color: "#A78BFA", fontWeight: 600 }}>Gemini</span>
          </div>
        </div>
        <p style={{ fontSize: 13, color: theme.textSecondary, fontWeight: 400, transition: "color 0.35s" }}>
          Ask anything about the current YouTube video.
        </p>

        {/* URL input bar */}
        <div className="flex items-center gap-2 mt-2.5">
          <div
            className="flex items-center gap-2 flex-1 rounded-xl px-2.5 py-2 transition-all duration-200"
            style={{
              background: theme.inputBg,
              border: urlError
                ? "1px solid rgba(239,68,68,0.6)"
                : "1px solid rgba(124,58,237,0.2)",
              boxShadow: urlError ? "0 0 0 2px rgba(239,68,68,0.1)" : "none",
              transition: "border-color 0.2s, background 0.35s",
            }}
          >
            <Link size={13} color={urlError ? "#EF4444" : "#7C3AED"} style={{ flexShrink: 0 }} />
            <input
              value={urlInput}
              onChange={(e) => { setUrlInput(e.target.value); setUrlError(false); }}
              onKeyDown={(e) => e.key === "Enter" && handleLoadVideo()}
              placeholder="Paste YouTube URL..."
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: theme.textPrimary,
                fontSize: 12,
                fontFamily: "Inter, sans-serif",
                minWidth: 0,
              }}
            />
            {urlInput && (
              <button
                onClick={() => { setUrlInput(""); setUrlError(false); }}
                style={{ background: "transparent", border: "none", cursor: "pointer", padding: 0, color: theme.textMuted, flexShrink: 0 }}
              >
                <X size={12} />
              </button>
            )}
          </div>
          <button
            onClick={handleLoadVideo}
            disabled={loading}
            className="flex items-center justify-center rounded-xl transition-all duration-200"
            style={{
              width: 34,
              height: 34,
              flexShrink: 0,
              background: loading ? "rgba(124,58,237,0.3)" : "linear-gradient(135deg,#7C3AED,#6D28D9)",
              border: "none",
              cursor: loading ? "default" : "pointer",
              boxShadow: loading ? "none" : "0 0 10px rgba(124,58,237,0.4)",
            }}
          >
            {loading
              ? <Loader size={13} color="#A78BFA" style={{ animation: "spin 0.8s linear infinite" }} />
              : <Send size={13} color="#fff" />
            }
          </button>
        </div>
        {urlError && (
          <p style={{ fontSize: 11, color: "#EF4444", marginTop: 4 }}>
            Please enter a valid YouTube URL.
          </p>
        )}
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </header>

      <div className="flex-shrink-0 px-4 pt-3 pb-2">
        <VideoCard theme={theme} videoUrl={videoUrl} videoLoaded={videoLoaded} />
      </div>

      <div className="flex-shrink-0 px-4 pb-2">
        <div className="flex gap-1.5 flex-wrap">
          {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => onQuickAction(label)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-200"
              style={{
                background: theme.dark ? "rgba(124,58,237,0.12)" : "#7C3AED",
                border: theme.dark ? "1px solid rgba(124,58,237,0.25)" : "1px solid #6D28D9",
                color: "#fff",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                boxShadow: theme.dark ? "none" : "0 2px 8px rgba(124,58,237,0.25)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = theme.dark ? "rgba(124,58,237,0.28)" : "#6D28D9";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 12px rgba(124,58,237,0.4)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = theme.dark ? "rgba(124,58,237,0.12)" : "#7C3AED";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = theme.dark ? "none" : "0 2px 8px rgba(124,58,237,0.25)";
              }}
            >
              <Icon size={11} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3" style={{ scrollbarWidth: "none" }}>
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} theme={theme} />
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      <div
        className="flex-shrink-0 px-4 py-3"
        style={{
          borderTop: `1px solid ${headerBorder}`,
          background: theme.dark ? "rgba(15,23,42,0.98)" : "rgba(241,245,249,0.98)",
          transition: "background 0.35s",
        }}
      >
        <div
          className="flex items-center gap-2 rounded-2xl px-3 py-2.5"
          style={{ background: theme.inputBg, border: `1px solid ${theme.borderColor}`, transition: "background 0.35s" }}
        >
          <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSend()}
            placeholder="Ask about this video..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: theme.textPrimary,
              fontSize: 13,
              fontFamily: "Inter, sans-serif",
              transition: "color 0.35s",
            }}
          />
          <button
            style={{ color: theme.textMuted, padding: 4, background: "transparent", border: "none", cursor: "pointer" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = theme.textSecondary)}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = theme.textMuted)}
          >
            <Mic size={16} />
          </button>
          <button
            onClick={() => onSend()}
            className="flex items-center justify-center rounded-xl transition-all duration-200"
            style={{
              width: 32,
              height: 32,
              background: inputValue.trim() ? "linear-gradient(135deg, #7C3AED, #6D28D9)" : "rgba(124,58,237,0.2)",
              border: "none",
              cursor: inputValue.trim() ? "pointer" : "default",
              boxShadow: inputValue.trim() ? "0 0 12px rgba(124,58,237,0.4)" : "none",
            }}
          >
            <Send size={14} color={inputValue.trim() ? "#fff" : "#6D28D9"} />
          </button>
        </div>
      </div>
    </div>
  );
}

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  return match ? match[1] : null;
}

function VideoCard({ theme, videoUrl, videoLoaded }: { theme: Theme; videoUrl: string; videoLoaded: boolean }) {
  const videoId = extractVideoId(videoUrl);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;
  const shortUrl = videoUrl.replace(/^https?:\/\/(www\.)?/, "");

  if (!videoLoaded || !videoId) {
    return (
      <div
        className="rounded-2xl flex items-center justify-center gap-3 p-4"
        style={{
          background: theme.dark ? "rgba(30,41,59,0.4)" : "rgba(124,58,237,0.04)",
          border: `1px dashed ${theme.dark ? "rgba(124,58,237,0.2)" : "rgba(124,58,237,0.25)"}`,
          minHeight: 68,
          transition: "background 0.35s",
        }}
      >
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{ width: 36, height: 36, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.2)" }}
        >
          <Link size={15} color="#7C3AED" />
        </div>
        <p style={{ fontSize: 12, color: theme.textMuted, lineHeight: 1.5, transition: "color 0.35s" }}>
          Paste a YouTube URL above and press <strong style={{ color: "#A78BFA" }}>Load</strong> to begin.
        </p>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, transition: "background 0.35s" }}
    >
      <div className="flex gap-3 p-2.5">
        <div
          className="flex-shrink-0 rounded-xl overflow-hidden"
          style={{ width: 80, height: 52, background: "#0F172A", flexShrink: 0 }}
        >
          <img
            src={thumbnailUrl!}
            alt="YouTube video thumbnail"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
          <p
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: theme.textPrimary,
              lineHeight: 1.4,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              transition: "color 0.35s",
            }}
          >
            youtu.be/{videoId}
          </p>
          <p
            style={{
              fontSize: 10,
              color: theme.textMuted,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              transition: "color 0.35s",
            }}
          >
            {shortUrl}
          </p>
        </div>
        <div className="flex-shrink-0 self-start">
          <span
            className="flex items-center gap-1 px-2 py-1 rounded-full"
            style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)" }}
          >
            <div className="rounded-full" style={{ width: 5, height: 5, background: "#22C55E", boxShadow: "0 0 4px #22C55E" }} />
            <span style={{ fontSize: 10, color: "#22C55E", fontWeight: 600, whiteSpace: "nowrap" }}>Loaded</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function ChatMessage({ message, theme }: { message: Message; theme: Theme }) {
  const isAI = message.role === "ai";
  return (
    <div className={`flex gap-2 ${isAI ? "justify-start" : "justify-end"}`}>
      {isAI && (
        <div
          className="flex-shrink-0 flex items-center justify-center rounded-full self-end"
          style={{ width: 26, height: 26, background: "linear-gradient(135deg, #7C3AED, #3B82F6)", boxShadow: "0 0 8px rgba(124,58,237,0.4)" }}
        >
          <Sparkles size={12} color="white" />
        </div>
      )}
      <div style={{ maxWidth: "75%" }}>
        <div
          className="px-3 py-2 rounded-2xl"
          style={
            isAI
              ? {
                  background: theme.cardBg,
                  border: `1px solid ${theme.borderColor}`,
                  borderBottomLeftRadius: 6,
                  transition: "background 0.35s",
                }
              : {
                  background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
                  borderBottomRightRadius: 6,
                  boxShadow: "0 4px 12px rgba(124,58,237,0.3)",
                }
          }
        >
          <p style={{ fontSize: 12.5, color: isAI ? theme.textPrimary : "#fff", lineHeight: 1.6, whiteSpace: "pre-line", transition: "color 0.35s" }}>
            {renderMarkdown(message.text)}
          </p>
        </div>
        <p style={{ fontSize: 10, color: theme.textMuted, marginTop: 3, textAlign: isAI ? "left" : "right", transition: "color 0.35s" }}>
          {message.time}
        </p>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2 justify-start">
      <div
        className="flex-shrink-0 flex items-center justify-center rounded-full"
        style={{ width: 26, height: 26, background: "linear-gradient(135deg, #7C3AED, #3B82F6)", boxShadow: "0 0 8px rgba(124,58,237,0.4)" }}
      >
        <Sparkles size={12} color="white" />
      </div>
      <div
        className="flex items-center gap-1 px-3 py-2.5 rounded-2xl"
        style={{ background: "rgba(30,41,59,0.9)", border: "1px solid rgba(124,58,237,0.15)", borderBottomLeftRadius: 6 }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-full"
            style={{ width: 6, height: 6, background: "#7C3AED", animation: `tubechat-bounce 1.2s ease-in-out ${i * 0.2}s infinite` }}
          />
        ))}
      </div>
      <style>{`
        @keyframes tubechat-bounce {
          0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

/* ── History Tab ── */
function HistoryTab({ theme }: { theme: Theme }) {
  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <header className="flex-shrink-0 px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${theme.borderColor}` }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: theme.textPrimary, transition: "color 0.35s" }}>Chat History</h2>
        <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 2, transition: "color 0.35s" }}>Your recent video conversations</p>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5" style={{ scrollbarWidth: "none" }}>
        {HISTORY_ITEMS.map((item) => (
          <button
            key={item.id}
            className="w-full text-left rounded-2xl p-3 flex gap-3 items-center transition-all duration-200"
            style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, cursor: "pointer", transition: "background 0.35s, border-color 0.2s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(124,58,237,0.4)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = theme.borderColor; }}
          >
            <div
              className="flex-shrink-0 flex items-center justify-center rounded-xl"
              style={{ width: 40, height: 40, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.2)" }}
            >
              <Sparkles size={16} color="#A78BFA" />
            </div>
            <div className="flex-1 min-w-0">
              <p style={{ fontSize: 12.5, fontWeight: 600, color: theme.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", transition: "color 0.35s" }}>
                {item.title}
              </p>
              <p style={{ fontSize: 11, color: theme.textMuted, marginTop: 1, transition: "color 0.35s" }}>{item.channel}</p>
            </div>
            <div className="flex-shrink-0 flex flex-col items-end gap-1">
              <span style={{ fontSize: 10, color: theme.textMuted, transition: "color 0.35s" }}>{item.date}</span>
              <span className="px-1.5 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.15)", fontSize: 10, color: "#A78BFA", fontWeight: 600 }}>
                {item.messages} msgs
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Notes Tab ── */
function NotesTab({ theme }: { theme: Theme }) {
  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <header className="flex-shrink-0 px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${theme.borderColor}` }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: theme.textPrimary, transition: "color 0.35s" }}>My Notes</h2>
        <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 2, transition: "color 0.35s" }}>AI-generated notes from your videos</p>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ scrollbarWidth: "none" }}>
        {NOTES.map((note) => (
          <div
            key={note.id}
            className="rounded-2xl p-3 transition-all duration-200"
            style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, cursor: "pointer", transition: "background 0.35s, border-color 0.2s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(124,58,237,0.4)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = theme.borderColor; }}
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <p style={{ fontSize: 13, fontWeight: 600, color: theme.textPrimary, transition: "color 0.35s" }}>{note.title}</p>
              <span style={{ fontSize: 10, color: theme.textMuted, flexShrink: 0, marginTop: 2, transition: "color 0.35s" }}>{note.date}</span>
            </div>
            <p style={{ fontSize: 11, color: "#7C3AED", marginBottom: 6, fontWeight: 500 }}>↳ {note.source}</p>
            <p style={{ fontSize: 12, color: theme.textSecondary, lineHeight: 1.5, transition: "color 0.35s" }}>{note.preview}</p>
          </div>
        ))}
        <div
          className="rounded-2xl p-4 flex flex-col items-center justify-center gap-2"
          style={{ background: "rgba(124,58,237,0.05)", border: "1px dashed rgba(124,58,237,0.2)", minHeight: 80 }}
        >
          <PenLine size={18} color={theme.textMuted} />
          <p style={{ fontSize: 12, color: theme.textMuted, textAlign: "center", transition: "color 0.35s" }}>
            Ask AI to take notes on any video and they'll appear here.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Settings Tab ── */
function SettingsTab({
  language, setLanguage, darkTheme, setDarkTheme,
  showLangDropdown, setShowLangDropdown, theme,
}: {
  language: string;
  setLanguage: (v: string) => void;
  darkTheme: boolean;
  setDarkTheme: (v: boolean) => void;
  showLangDropdown: boolean;
  setShowLangDropdown: (v: boolean) => void;
  theme: Theme;
}) {
  const langs = ["English", "Spanish", "French", "German", "Japanese", "Portuguese", "Chinese"];

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <header className="flex-shrink-0 px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${theme.borderColor}` }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: theme.textPrimary, transition: "color 0.35s" }}>Settings</h2>
        <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 2, transition: "color 0.35s" }}>Configure TubeChat AI</p>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ scrollbarWidth: "none" }}>

        {/* AI Model */}
        <SettingsSection label="AI Model" theme={theme}>
          <div
            className="flex items-center gap-3 rounded-xl p-3"
            style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, transition: "background 0.35s" }}
          >
            <div
              className="flex items-center justify-center rounded-lg"
              style={{ width: 34, height: 34, background: "linear-gradient(135deg, #7C3AED, #3B82F6)", boxShadow: "0 0 10px rgba(124,58,237,0.4)" }}
            >
              <Zap size={15} color="white" />
            </div>
            <div className="flex-1">
              <p style={{ fontSize: 13, fontWeight: 600, color: theme.textPrimary, transition: "color 0.35s" }}>Gemini 1.5 Pro</p>
              <p style={{ fontSize: 11, color: "#22C55E", fontWeight: 500 }}>Connected</p>
            </div>
            <div className="rounded-full px-2 py-1" style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)" }}>
              <div className="rounded-full" style={{ width: 6, height: 6, background: "#22C55E", boxShadow: "0 0 4px #22C55E", margin: "0 auto" }} />
            </div>
          </div>
        </SettingsSection>

        {/* Language */}
        <SettingsSection label="Response Language" theme={theme}>
          <div className="relative">
            <button
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 transition-all duration-200"
              style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, cursor: "pointer", transition: "background 0.35s" }}
            >
              <Globe size={15} color="#A78BFA" />
              <span style={{ flex: 1, textAlign: "left", fontSize: 13, color: theme.textPrimary, transition: "color 0.35s" }}>{language}</span>
              <ChevronDown size={14} color={theme.textMuted} style={{ transform: showLangDropdown ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
            </button>
            {showLangDropdown && (
              <div
                className="absolute w-full rounded-xl overflow-hidden"
                style={{
                  top: "calc(100% + 4px)",
                  background: theme.cardBg,
                  border: `1px solid rgba(124,58,237,0.25)`,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
                  zIndex: 10,
                  transition: "background 0.35s",
                }}
              >
                {langs.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => { setLanguage(lang); setShowLangDropdown(false); }}
                    className="w-full px-3 py-2 text-left transition-all duration-150"
                    style={{
                      background: lang === language ? "rgba(124,58,237,0.2)" : "transparent",
                      color: lang === language ? "#C4B5FD" : theme.textSecondary,
                      fontSize: 12.5,
                      cursor: "pointer",
                      border: "none",
                      borderBottom: `1px solid ${theme.borderColor}`,
                    }}
                    onMouseEnter={(e) => { if (lang !== language) (e.currentTarget as HTMLButtonElement).style.background = "rgba(124,58,237,0.1)"; }}
                    onMouseLeave={(e) => { if (lang !== language) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>
        </SettingsSection>

        {/* Appearance — theme toggle with icon swap */}
        <SettingsSection label="Appearance" theme={theme}>
          <div
            className="flex items-center gap-3 rounded-xl px-3 py-2.5"
            style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, transition: "background 0.35s" }}
          >
            {darkTheme ? (
              <Moon size={15} color="#A78BFA" />
            ) : (
              <Sun size={15} color="#F59E0B" />
            )}
            <span style={{ flex: 1, fontSize: 13, color: theme.textPrimary, transition: "color 0.35s" }}>
              {darkTheme ? "Dark Theme" : "Light Theme"}
            </span>
            <button
              onClick={() => setDarkTheme(!darkTheme)}
              className="relative rounded-full transition-all duration-300"
              style={{
                width: 40,
                height: 22,
                background: darkTheme ? "linear-gradient(135deg, #7C3AED, #6D28D9)" : "rgba(245,158,11,0.3)",
                border: "none",
                cursor: "pointer",
                boxShadow: darkTheme ? "0 0 8px rgba(124,58,237,0.4)" : "0 0 8px rgba(245,158,11,0.3)",
              }}
            >
              <div
                className="absolute rounded-full flex items-center justify-center"
                style={{
                  width: 16,
                  height: 16,
                  background: "#fff",
                  top: 3,
                  left: darkTheme ? 21 : 3,
                  transition: "left 0.25s cubic-bezier(0.34,1.56,0.64,1)",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                }}
              >
                {darkTheme ? (
                  <Moon size={8} color="#7C3AED" />
                ) : (
                  <Sun size={8} color="#F59E0B" />
                )}
              </div>
            </button>
          </div>
        </SettingsSection>

        {/* GitHub */}
        <SettingsSection label="Developer" theme={theme}>
          <a
            href="#"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 w-full transition-all duration-200"
            style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}`, textDecoration: "none", transition: "background 0.35s, border-color 0.2s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(124,58,237,0.4)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = theme.borderColor; }}
          >
            <Github size={15} color="#A78BFA" />
            <div className="flex-1">
              <p style={{ fontSize: 13, color: theme.textPrimary, fontWeight: 500, transition: "color 0.35s" }}>GitHub Repository</p>
              <p style={{ fontSize: 11, color: theme.textMuted, transition: "color 0.35s" }}>View source · Report issues</p>
            </div>
            <ArrowLeft size={13} color={theme.textMuted} style={{ transform: "rotate(180deg)" }} />
          </a>
        </SettingsSection>

        <div className="flex justify-center pt-1 pb-2">
          <span style={{ fontSize: 11, color: theme.textMuted, transition: "color 0.35s" }}>TubeChat AI v1.0.0 — Built with Gemini</span>
        </div>
      </div>
    </div>
  );
}

function SettingsSection({ label, children, theme }: { label: string; children: React.ReactNode; theme: Theme }) {
  return (
    <div>
      <p style={{ fontSize: 11, color: theme.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6, transition: "color 0.35s" }}>
        {label}
      </p>
      {children}
    </div>
  );
}

/* ── Bottom Nav ── */
function BottomNav({ activeTab, setActiveTab, theme }: { activeTab: Tab; setActiveTab: (t: Tab) => void; theme: Theme }) {
  const tabs: { id: Tab; icon: typeof Home; label: string }[] = [
    { id: "home", icon: Home, label: "Home" },
    { id: "history", icon: History, label: "History" },
    { id: "notes", icon: FileText, label: "Notes" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div
      className="flex-shrink-0 flex items-center px-2 pb-2 pt-1"
      style={{
        borderTop: `1px solid ${theme.borderColor}`,
        background: theme.dark ? "rgba(15,23,42,0.98)" : "rgba(241,245,249,0.98)",
        backdropFilter: "blur(12px)",
        transition: "background 0.35s",
      }}
    >
      {tabs.map(({ id, icon: Icon, label }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl transition-all duration-200"
            style={{ background: active ? "rgba(124,58,237,0.12)" : "transparent", border: "none", cursor: "pointer" }}
          >
            <Icon
              size={18}
              color={active ? "#A78BFA" : theme.textMuted}
              style={{ filter: active ? "drop-shadow(0 0 4px rgba(167,139,250,0.6))" : "none", transition: "all 0.2s" }}
            />
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 400, color: active ? "#A78BFA" : theme.textMuted, transition: "all 0.2s" }}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}