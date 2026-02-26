import { useState, useRef, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  FileText,
  Send,
  Bot,
  User,
  Sparkles,
  TrendingUp,
  Target,
  Lightbulb,
  Loader2,
  Trash2,
  Map,
} from "lucide-react";
import { aiService } from "../../../services";

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "Hello! 👋 I'm **SkillSage AI**, your personal academic and career assistant powered by Google Gemini.\n\nI can help you with:\n• 🎯 Career guidance & job market insights\n• 📚 Study plans & learning roadmaps\n• 💡 Project ideas & technical guidance\n• 📝 Resume improvement tips\n• 🎤 Interview preparation\n\nWhat would you like to know?",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/student" },
    {
      icon: BookOpen,
      label: "Academics",
      path: "/dashboard/student/academics",
    },
    {
      icon: Award,
      label: "Skills & Projects",
      path: "/dashboard/student/skills",
    },
    { icon: FileText, label: "Resume", path: "/dashboard/student/resume" },
    {
      icon: Briefcase,
      label: "Placements",
      path: "/dashboard/student/placements",
    },
    { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/student/assistant",
    },
    { icon: Settings, label: "Settings", path: "/dashboard/student/settings" },
  ];

  const quickActions = [
    {
      icon: TrendingUp,
      label: "Career Guidance",
      prompt:
        "Give me career guidance for a computer science student. What are the top career paths in 2026?",
      color: "bg-blue-500",
    },
    {
      icon: Target,
      label: "Skill Assessment",
      prompt:
        "As a student who knows JavaScript, React, and Node.js, what skills should I prioritize learning next for better job prospects?",
      color: "bg-purple-500",
    },
    {
      icon: Lightbulb,
      label: "Project Ideas",
      prompt:
        "Suggest 5 impressive full-stack project ideas that would stand out on my resume and GitHub profile.",
      color: "bg-orange-500",
    },
    {
      icon: BookOpen,
      label: "Study Plan",
      prompt:
        "Create a 30-day study plan for preparing for software engineering interviews, covering DSA, system design, and behavioral questions.",
      color: "bg-green-500",
    },
  ];

  const suggestions = [
    "How can I improve my resume for tech companies?",
    "What are the best companies hiring freshers in 2026?",
    "Help me prepare for a React.js interview",
    "Create a learning roadmap for full stack development",
    "What soft skills should I develop as an engineer?",
    "Compare MERN stack vs Next.js for new projects",
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text || text.trim().length === 0 || loading) return;

    const userMessage = {
      type: "user",
      text: text.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      // Send conversation history for context
      const history = messages.map((m) => ({ type: m.type, text: m.text }));
      const res = await aiService.chat(text.trim(), history);

      const botMessage = {
        type: "bot",
        text: res.data.data.message,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      const status = err.response?.status;
      const apiMessage = err.response?.data?.message;
      const friendlyMessage =
        status === 429
          ? "AI assistant is currently rate-limited. Please retry after a short wait."
          : status === 503
            ? "AI assistant is temporarily unavailable. Please try again shortly."
            : apiMessage || "Failed to get AI response. Please try again.";

      setError(friendlyMessage);
      // Add error message to chat
      const errorMessage = {
        type: "bot",
        text: "⚠️ Sorry, I encountered an error. " + friendlyMessage,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuickAction = (prompt) => {
    sendMessage(prompt);
  };

  const clearChat = () => {
    setMessages([
      {
        type: "bot",
        text: "Chat cleared! 🧹 How can I help you today?",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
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
      const isBullet = line.startsWith("• ") || line.startsWith("- ");
      const isNumbered = /^\d+\.\s/.test(line);
      return (
        <span
          key={i}
          className={`block ${isBullet || isNumbered ? "ml-2" : ""}`}
        >
          {line.trim().length === 0 ? "\u00A0" : renderInlineBold(line)}
        </span>
      );
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">SkillSage AI 🤖</h1>
                <p className="text-gray-600">
                  Powered by Google Gemini • Your personal career advisor
                </p>
              </div>
            </div>
            <button
              onClick={clearChat}
              className="btn btn-secondary text-sm"
              title="Clear chat"
            >
              <Trash2 className="w-4 h-4" /> Clear
            </button>
          </div>
          {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
        </div>

        {/* Quick Actions */}
        {messages.length <= 1 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={() => handleQuickAction(action.prompt)}
                  className="card hover:shadow-lg transition-all duration-300 hover:scale-[1.02] text-center group"
                >
                  <div
                    className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-semibold text-sm">{action.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Chat Interface */}
        <div
          className="card flex flex-col"
          style={{ height: messages.length <= 1 ? "500px" : "650px" }}
        >
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex gap-3 max-w-[85%] ${message.type === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow ${
                      message.type === "bot"
                        ? message.isError
                          ? "bg-red-500"
                          : "bg-gradient-to-br from-blue-500 to-purple-500"
                        : "bg-gradient-to-br from-green-500 to-emerald-500"
                    }`}
                  >
                    {message.type === "bot" ? (
                      <Bot className="w-5 h-5 text-white" />
                    ) : (
                      <User className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div>
                    <div
                      className={`p-4 rounded-2xl ${
                        message.type === "bot"
                          ? message.isError
                            ? "bg-red-50 text-red-800 border border-red-200"
                            : "bg-gray-100 text-gray-800"
                          : "bg-gradient-to-br from-blue-500 to-purple-500 text-white"
                      }`}
                    >
                      <div className="text-sm leading-relaxed">
                        {renderMessage(message.text)}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 px-2">
                      {message.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="flex gap-3 max-w-[85%]">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0 shadow">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="p-4 bg-gray-100 rounded-2xl">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      <span className="text-sm text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggestion chips */}
          {messages.length <= 2 && (
            <div className="px-6 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs hover:bg-blue-100 transition-colors disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-gray-200"
          >
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask me anything about academics or career..."
                className="flex-1 form-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || !input.trim()}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
