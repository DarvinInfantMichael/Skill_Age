import { useState, useRef, useEffect, useMemo } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { studentMenuItems } from "../../../constants/studentMenu";
import { aiService } from "../../../services";
import {
  Loader2,
  Send,
  Trash2,
  Plus,
  MessageSquare,
  Clock,
  Edit3,
  Check,
  X,
  ArrowRight,
} from "lucide-react";

const createBotGreeting = (text) => ({
  type: "bot",
  text,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
  timestamp: new Date().toISOString(),
  clientId: `bot-${Date.now()}`,
});

const withClientIds = (items = []) =>
  items.map((item, index) => ({
    ...item,
    clientId:
      item.clientId ||
      `${item.type || "msg"}-${item.timestamp || item.time || Date.now()}-${index}`,
  }));

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(false);
  const [error, setError] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [savingTitle, setSavingTitle] = useState(false);
  const [activeAnchorId, setActiveAnchorId] = useState(null);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const messageRefs = useRef({});

  const currentSession = useMemo(
    () => sessions.find((session) => session.id === currentSessionId) || null,
    [sessions, currentSessionId],
  );

  const requestAnchors = useMemo(
    () => messages.filter((message) => message.type === "user"),
    [messages],
  );

  useEffect(() => {
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setTitleDraft(currentSession?.title || "");
  }, [currentSessionId, currentSession]);

  useEffect(() => {
    if (!isEditingTitle) return;
    inputRef.current?.focus();
  }, [isEditingTitle]);

  const fetchSessions = async (preferredSessionId = null) => {
    try {
      const res = await aiService.getSessions();
      if (res.data.success) {
        const fetchedSessions = res.data.data;
        setSessions(fetchedSessions);

        const preferred =
          fetchedSessions.find(
            (session) => session.id === preferredSessionId,
          ) ||
          fetchedSessions.find((session) => session.id === currentSessionId) ||
          fetchedSessions.find((session) => session.isCurrent) ||
          fetchedSessions[0];

        if (preferred?.id) {
          setCurrentSessionId(preferred.id);
          fetchHistory(preferred.id);
        } else {
          setCurrentSessionId(null);
          setMessages([
            createBotGreeting(
              "Hello. I am SkillSage AI, your personal academic and career assistant. Start a new conversation to begin.",
            ),
          ]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch sessions:", err);
    }
  };

  const fetchHistory = async (sessionId) => {
    try {
      setFetchingHistory(true);
      const res = await aiService.getChatHistory(sessionId);
      if (res.data.success) {
        if (res.data.data.length === 0) {
          setMessages([
            createBotGreeting(
              "Hello. I am SkillSage AI, your personal academic and career assistant. How can I assist you today?",
            ),
          ]);
        } else {
          setMessages(withClientIds(res.data.data));
        }
      }
    } catch (err) {
      console.error("Failed to fetch chat history:", err);
    } finally {
      setFetchingHistory(false);
    }
  };

  const startNewChat = async () => {
    try {
      setLoading(true);
      const res = await aiService.newChat();
      if (res.data.success) {
        const newSession = res.data.data;
        setCurrentSessionId(newSession.sessionId);
        setIsEditingTitle(false);
        setTitleDraft(newSession.title || "New Conversation");
        setMessages([
          createBotGreeting("Started a new conversation. How can I help you?"),
        ]);
        fetchSessions(newSession.sessionId);
      }
    } catch {
      setError("Failed to start new chat");
    } finally {
      setLoading(false);
    }
  };

  const selectSession = (id) => {
    setIsEditingTitle(false);
    setCurrentSessionId(id);
    fetchHistory(id);
  };

  const recommendations = [
    {
      label: "Career Guidance",
      prompt: "Give me career guidance for a computer science student.",
    },
    {
      label: "Skill Assessment",
      prompt: "What skills should I prioritize learning next?",
    },
    {
      label: "Project Ideas",
      prompt: "Suggest full-stack project ideas for my resume.",
    },
    { label: "Study Plan", prompt: "Create a 30-day study plan for DSA." },
    {
      label: "Resume Tips",
      prompt: "How can I improve my resume for tech companies?",
    },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const scrollToMessage = (clientId) => {
    setActiveAnchorId(clientId);
    messageRefs.current[clientId]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const sendMessage = async (text) => {
    if (!text || text.trim().length === 0 || loading) return;

    const userMessage = {
      type: "user",
      text: text.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      timestamp: new Date().toISOString(),
      clientId: `user-${Date.now()}`,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await aiService.chat(text.trim(), [], currentSessionId);
      const botMessage = {
        type: "bot",
        text: res.data.data.message,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        timestamp: new Date().toISOString(),
        clientId: `bot-${Date.now()}`,
      };
      setMessages((prev) => [...prev, botMessage]);
      // Update session title if it was "New Conversation"
      if (
        sessions.find((s) => s.id === currentSessionId)?.title ===
        "New Conversation"
      ) {
        fetchSessions(currentSessionId);
      }
    } catch {
      setError("Failed to get AI response. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = async () => {
    if (confirm("Are you sure you want to delete this conversation history?")) {
      try {
        await aiService.clearHistory(currentSessionId);
        startNewChat();
      } catch {
        setError("Failed to clear chat history.");
      }
    }
  };

  const saveTitle = async () => {
    const nextTitle = titleDraft.trim();
    if (!currentSessionId) return;
    if (nextTitle.length < 3 || nextTitle.length > 80) {
      setError("Title must be between 3 and 80 characters.");
      return;
    }

    try {
      setSavingTitle(true);
      setError("");
      const res = await aiService.updateSessionTitle(
        currentSessionId,
        nextTitle,
      );
      if (res.data.success) {
        setSessions((prev) =>
          prev.map((session) =>
            session.id === currentSessionId
              ? { ...session, title: res.data.data.title }
              : session,
          ),
        );
        setIsEditingTitle(false);
      }
    } catch {
      setError("Failed to update chat title.");
    } finally {
      setSavingTitle(false);
    }
  };

  const renderInlineBold = (line) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const renderMessage = (text) => {
    return text.split("\n").map((line, i) => {
      const trimmedLine = line.trim();
      const headerMatch = trimmedLine.match(/^(#{1,6})\s+(.*)$/);
      if (headerMatch) {
        const level = headerMatch[1].length;
        const content = headerMatch[2];
        const headerClasses = [
          "",
          "text-xl font-semibold mb-3 mt-4",
          "text-lg font-semibold mb-2 mt-3",
          "text-base font-semibold mb-2 mt-2",
          "text-sm font-semibold mb-1",
          "text-xs font-semibold mb-1",
          "text-xs font-semibold mb-1",
        ];
        return (
          <span
            key={i}
            className={`block ${headerClasses[level] || "font-semibold"}`}
          >
            {renderInlineBold(content)}
          </span>
        );
      }
      const isBullet =
        trimmedLine.startsWith("• ") ||
        trimmedLine.startsWith("- ") ||
        trimmedLine.startsWith("* ");
      const isNumbered = /^\d+\.\s/.test(trimmedLine);
      return (
        <span
          key={i}
          className={`block ${isBullet || isNumbered ? "ml-4 mb-2" : "mb-3"} ${trimmedLine.length === 0 ? "h-3" : ""}`}
        >
          {trimmedLine.length === 0 ? "" : renderInlineBold(line)}
        </span>
      );
    });
  };

  const getTimeRemaining = (expiresAt) => {
    const remaining = new Date(expiresAt) - new Date();
    if (remaining <= 0) return "Expiring now";
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m left`;
  };

  return (
    <div
      className="flex h-screen bg-white transition-all duration-300"
      style={{ marginLeft: "var(--sidebar-width, 16rem)" }}
    >
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      {/* History Sidebar */}
      <aside className="w-72 flex-shrink-0 bg-gray-50 border-r border-gray-200 flex flex-col">
        <div className="p-6 pb-4">
          <button
            onClick={startNewChat}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-black transition-all shadow-sm disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          <div className="px-2 mb-2">
            <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              History (Expiring)
            </h2>
          </div>
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => selectSession(session.id)}
              className={`w-full text-left p-3 rounded-xl transition-all group border border-transparent ${
                currentSessionId === session.id
                  ? "bg-white border-gray-200 shadow-sm"
                  : "hover:bg-gray-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <MessageSquare
                  className={`w-4 h-4 mt-0.5 flex-shrink-0 ${currentSessionId === session.id ? "text-gray-900" : "text-gray-400"}`}
                />
                <div className="min-w-0">
                  <p
                    className={`text-xs font-semibold truncate ${currentSessionId === session.id ? "text-gray-900" : "text-gray-600"}`}
                  >
                    {session.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Clock className="w-3 h-3 text-gray-300" />
                    <span className="text-[10px] text-gray-400 font-medium">
                      {getTimeRemaining(session.expiresAt)}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Fixed Header */}
        <header className="flex-shrink-0 bg-white border-b border-gray-200 px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                {isEditingTitle ? (
                  <>
                    <input
                      ref={inputRef}
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      className="w-72 max-w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-900 focus:border-gray-900 focus:outline-none"
                      maxLength={80}
                    />
                    <button
                      onClick={saveTitle}
                      disabled={savingTitle}
                      className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                      title="Save title"
                    >
                      {savingTitle ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingTitle(false);
                        setTitleDraft(currentSession?.title || "");
                      }}
                      className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <h1 className="text-xl font-semibold text-gray-900 truncate">
                      {currentSession?.title || "SkillSage AI"}
                    </h1>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                      title="Edit chat title"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={clearChat}
                      className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50"
                      title="Delete current chat"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-500">
                Career and placement assistance. Chat data expires automatically
                in 4 hours.
              </p>
            </div>
            <div className="text-xs text-gray-400 font-medium hidden md:block">
              Ordered thread view
            </div>
          </div>
          {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        </header>

        <div className="flex-1 overflow-hidden bg-gray-50/30">
          <div className="h-full grid grid-cols-1 xl:grid-cols-[1fr_240px]">
            {/* Scrollable Chat Area */}
            <main className="overflow-y-auto px-8 py-6">
              <div className="max-w-4xl mx-auto space-y-8">
                {fetchingHistory ? (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-4" />
                    <span className="text-sm text-slate-400">
                      Loading conversation...
                    </span>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={message.clientId || index}
                      ref={(el) => {
                        if (el && message.clientId) {
                          messageRefs.current[message.clientId] = el;
                        }
                      }}
                      className={`flex flex-col ${message.type === "user" ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-baseline gap-2 mb-1 px-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          {message.type === "user" ? "You" : "SkillSage AI"}
                        </span>
                        <span className="text-[10px] text-gray-300">
                          {message.time}
                        </span>
                      </div>
                      <div
                        className={`p-5 rounded-2xl max-w-[85%] text-sm leading-relaxed shadow-sm ${
                          message.type === "bot"
                            ? message.isError
                              ? "bg-red-50 text-red-700 border border-red-100"
                              : "bg-white text-gray-800 border border-gray-100"
                            : "bg-gray-900 text-white"
                        }`}
                      >
                        {renderMessage(message.text)}
                      </div>
                    </div>
                  ))
                )}
                {loading && !fetchingHistory && (
                  <div className="flex items-center gap-3 text-gray-400 px-1">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-300" />
                    <span className="text-xs text-slate-400">
                      Processing...
                    </span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </main>

            {/* Request Timeline */}
            <aside className="hidden xl:flex flex-col border-l border-gray-200 bg-white">
              <div className="px-4 py-4 border-b border-gray-100">
                <h3 className="text-xs font-bold tracking-wide text-gray-500 uppercase">
                  Request Lines
                </h3>
                <p className="text-[11px] text-gray-400 mt-1">
                  Click a request to jump to that point in chat
                </p>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
                {requestAnchors.length === 0 ? (
                  <div className="text-[11px] text-gray-400 px-1 py-2">
                    Send a request to build your timeline.
                  </div>
                ) : (
                  requestAnchors.map((anchor, index) => (
                    <button
                      key={anchor.clientId || `${anchor.timestamp}-${index}`}
                      onClick={() => scrollToMessage(anchor.clientId)}
                      className={`w-full text-left rounded-lg px-2 py-2 transition-colors ${
                        activeAnchorId === anchor.clientId
                          ? "bg-gray-100"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="h-px flex-1 bg-gray-300" />
                        <span className="text-[10px] font-semibold text-gray-500">
                          Q{index + 1}
                        </span>
                        <ArrowRight className="w-3 h-3 text-gray-300" />
                      </div>
                      <p className="text-[11px] text-gray-600 line-clamp-2">
                        {anchor.text}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </aside>
          </div>
        </div>

        {/* Fixed Input Area */}
        <footer className="flex-shrink-0 bg-white border-t border-gray-200 p-6">
          <div className="max-w-4xl mx-auto">
            {/* Recommendations */}
            <div className="flex flex-wrap gap-2 mb-4">
              {recommendations.map((rec, index) => (
                <button
                  key={index}
                  onClick={() => setInput(rec.prompt)}
                  className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-full text-xs font-medium hover:border-gray-900 hover:text-gray-900 hover:bg-gray-50 transition-all"
                >
                  {rec.label}
                </button>
              ))}
            </div>

            {/* Input Field */}
            <form onSubmit={handleSubmit} className="relative group">
              <input
                ref={inputRef}
                type="text"
                placeholder="Type your question here..."
                className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-gray-900 focus:outline-none transition-all pr-14 text-sm font-medium"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-xl bg-gray-900 text-white hover:bg-black transition-colors disabled:opacity-30"
                disabled={loading || !input.trim()}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin p-0.5" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </footer>
      </div>
    </div>
  );
}
