import { useState, useRef } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  FileText,
  Download,
  Upload,
  Star,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Eye,
  Loader2,
  X,
  Sparkles,
  Target,
  Zap,
  ShieldCheck,
  Map,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { aiService } from "../../../services";

export default function Resume() {
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [activeTab, setActiveTab] = useState("upload"); // upload | results
  const fileInputRef = useRef(null);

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

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    setFileName(file.name);
    setUploading(true);
    setError("");

    try {
      const res = await aiService.uploadResume(file);
      setResumeText(res.data.data.text);
      setUploading(false);
    } catch (err) {
      setError(getResumeErrorMessage(err, "upload"));
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText || resumeText.trim().length < 50) {
      setError(
        "Please upload a resume or paste at least 50 characters of text",
      );
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const res = await aiService.analyzeResume(resumeText);
      setAnalysis(res.data.data);
      if (res.data?.meta?.parsedSuccessfully === false) {
        setError(
          "AI returned partially malformed output. Showing normalized fallback analysis; you can retry for a fuller report.",
        );
      }
      setActiveTab("results");
    } catch (err) {
      setError(getResumeErrorMessage(err, "analyze"));
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setResumeText("");
    setAnalysis(null);
    setFileName("");
    setError("");
    setActiveTab("upload");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreGradient = (score) => {
    if (score >= 80) return "from-green-500 to-emerald-500";
    if (score >= 60) return "from-blue-500 to-cyan-500";
    if (score >= 40) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  const getBarColor = (score) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#3b82f6";
    if (score >= 40) return "#f59e0b";
    return "#ef4444";
  };

  const getResumeErrorMessage = (err, operation) => {
    const status = err?.response?.status;
    const message = err?.response?.data?.message || "";

    if (status === 429) {
      return "AI quota/rate-limit reached. Please wait a minute and retry analysis.";
    }

    if (status === 503) {
      return "AI service is temporarily unavailable. Please retry in a short while.";
    }

    if (
      operation === "upload" &&
      (status === 400 || /pdf|file/i.test(message))
    ) {
      return message || "Invalid PDF. Upload a valid text-based PDF under 5MB.";
    }

    if (operation === "analyze" && /parse|malformed/i.test(message)) {
      return "AI response parsing failed. Please retry once; if it repeats, simplify resume formatting and try again.";
    }

    return (
      message ||
      (operation === "upload"
        ? "Failed to process PDF"
        : "Failed to analyze resume. Please try again.")
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">AI Resume Analyzer 📝</h1>
            <p className="text-gray-600">
              Upload your resume and get AI-powered feedback instantly
            </p>
          </div>
          {analysis && (
            <button onClick={resetAll} className="btn btn-secondary">
              <Upload className="w-5 h-5" /> Analyze Another
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-800">{error}</p>
            {!loading && (
              <button
                onClick={handleAnalyze}
                className="btn btn-secondary text-xs ml-3"
                disabled={!resumeText || resumeText.trim().length < 50}
              >
                Retry
              </button>
            )}
            <button onClick={() => setError("")} className="ml-auto">
              <X className="w-4 h-4 text-red-600" />
            </button>
          </div>
        )}

        {/* Upload Section */}
        {activeTab === "upload" && (
          <div className="space-y-6">
            {/* Upload Area */}
            <div className="card">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Upload className="w-6 h-6 text-blue-600" />
                Upload Your Resume
              </h3>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-300 rounded-xl p-10 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                {uploading ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                    <p className="text-blue-600 font-semibold">
                      Processing "{fileName}"...
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Extracting text from PDF
                    </p>
                  </div>
                ) : fileName ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                    <p className="text-green-600 font-semibold">✓ {fileName}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {resumeText.length} characters extracted
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Click to upload a different file
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="w-12 h-12 text-blue-400 mb-4" />
                    <p className="text-lg font-semibold text-gray-700 mb-1">
                      Drop your PDF resume here
                    </p>
                    <p className="text-sm text-gray-500">
                      or click to browse • PDF only • Max 5MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Or Paste Text */}
            <div className="card">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                Or Paste Resume Text
              </h3>
              <textarea
                className="form-input w-full"
                rows="8"
                placeholder="Paste your resume content here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-2">
                {resumeText.length} characters
              </p>
            </div>

            {/* Analyze Button */}
            <button
              onClick={handleAnalyze}
              disabled={loading || !resumeText || resumeText.trim().length < 50}
              className="btn btn-primary w-full py-4 text-lg justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Analyzing with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  Analyze Resume with AI
                </>
              )}
            </button>

            {/* How it works */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="card text-center bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <Target className="w-10 h-10 text-blue-600 mx-auto mb-3" />
                <h4 className="font-bold mb-1">ATS Check</h4>
                <p className="text-sm text-gray-600">
                  Checks compatibility with Applicant Tracking Systems
                </p>
              </div>
              <div className="card text-center bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <Zap className="w-10 h-10 text-purple-600 mx-auto mb-3" />
                <h4 className="font-bold mb-1">Smart Scoring</h4>
                <p className="text-sm text-gray-600">
                  AI scores each section of your resume individually
                </p>
              </div>
              <div className="card text-center bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <ShieldCheck className="w-10 h-10 text-green-600 mx-auto mb-3" />
                <h4 className="font-bold mb-1">Actionable Tips</h4>
                <p className="text-sm text-gray-600">
                  Get specific, actionable suggestions to improve
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {activeTab === "results" && analysis && (
          <div className="space-y-6">
            {/* Overall Score Banner */}
            <div
              className={`card bg-gradient-to-br ${getScoreGradient(analysis.overallScore)} text-white`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-1">
                    Overall Resume Score
                  </h3>
                  <p className="text-white/80">
                    {analysis.scoreLabel || "Analyzed"}
                  </p>
                  <p className="text-white/70 mt-2 text-sm max-w-lg">
                    {analysis.summary}
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-32 h-32 rounded-full bg-white/20 backdrop-blur flex items-center justify-center shadow-xl border-4 border-white/30">
                    <div className="text-5xl font-black">
                      {analysis.overallScore}
                    </div>
                  </div>
                  <p className="text-sm mt-2 font-semibold text-white/90">
                    /100
                  </p>
                </div>
              </div>
            </div>

            {/* Section Scores & ATS */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 card">
                <h3 className="text-xl font-bold mb-6">Section Analysis</h3>
                <div className="space-y-4">
                  {(analysis.sections || []).map((section, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{section.name}</span>
                          {section.status === "complete" && (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          )}
                          {section.status === "good" && (
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                          )}
                          {section.status === "needs-work" && (
                            <AlertCircle className="w-5 h-5 text-orange-600" />
                          )}
                          {section.status === "missing" && (
                            <X className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                        <span
                          className={`text-sm font-bold ${getScoreColor(section.score)}`}
                        >
                          {section.score}%
                        </span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${section.score}%`,
                            backgroundColor: getBarColor(section.score),
                          }}
                        ></div>
                      </div>
                      {section.feedback && (
                        <p className="text-xs text-gray-600">
                          {section.feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ATS Compatibility */}
              <div className="card">
                <h3 className="text-xl font-bold mb-4">ATS Compatibility</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        {
                          name: "Compatible",
                          value: analysis.atsScore || 0,
                          color: "#10b981",
                        },
                        {
                          name: "Needs Work",
                          value: 100 - (analysis.atsScore || 0),
                          color: "#ef4444",
                        },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="text-center mt-2">
                  <span className="text-3xl font-bold text-green-600">
                    {analysis.atsScore || 0}%
                  </span>
                  <p className="text-sm text-gray-600">ATS Score</p>
                </div>

                {/* Keywords */}
                {analysis.keywords && (
                  <div className="mt-6 space-y-3">
                    {analysis.keywords.found?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-green-700 mb-2">
                          ✓ Found Keywords
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {analysis.keywords.found.map((k, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {analysis.keywords.missing?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-red-700 mb-2">
                          ✗ Missing Keywords
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {analysis.keywords.missing.map((k, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Strengths */}
            {analysis.strengths?.length > 0 && (
              <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Star className="w-6 h-6 text-green-600" />
                  Strengths
                </h3>
                <div className="grid md:grid-cols-3 gap-3">
                  {analysis.strengths.map((str, i) => (
                    <div
                      key={i}
                      className="p-3 bg-white rounded-lg flex items-start gap-2"
                    >
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-800">{str}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Suggestions */}
            <div className="card">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-6 h-6 text-yellow-500" />
                <h3 className="text-xl font-bold">AI-Powered Suggestions</h3>
              </div>
              <div className="space-y-4">
                {(analysis.suggestions || []).map((suggestion, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-l-4 ${
                      suggestion.type === "critical"
                        ? "bg-red-50 border-red-500"
                        : suggestion.type === "warning"
                          ? "bg-yellow-50 border-yellow-500"
                          : "bg-blue-50 border-blue-500"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">
                          {suggestion.title}
                        </h4>
                        <p className="text-sm text-gray-700">
                          {suggestion.description}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ml-3 flex-shrink-0 ${
                          suggestion.impact === "High"
                            ? "bg-red-100 text-red-700"
                            : suggestion.impact === "Medium"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {suggestion.impact} Impact
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
