import { useState, useRef, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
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
  Award,
  Lightbulb,
  ArrowRight,
  FileCheck,
  BarChart3,
  PieChart as PieChartIcon,
  RefreshCw,
  FileWarning,
  Info,
  Clock,
  Share2,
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";
import { aiService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";

export default function Resume() {
  // Resume state
  const [resumeText, setResumeText] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const resumeFileRef = useRef(null);

  // Job Description state
  const [jobDescription, setJobDescription] = useState("");
  const [jdFileName, setJdFileName] = useState("");
  const jdFileRef = useRef(null);

  // Analysis state
  const [basicAnalysis, setBasicAnalysis] = useState(null);
  const [jdAnalysis, setJdAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [_analysisTime, setAnalysisTime] = useState(0);
  const [activeTab, setActiveTab] = useState("upload"); // upload | basic | jd-compare

  // Auto-hide success messages
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Auto-hide errors after 10 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 10000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // File upload handlers
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file for resume");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume file size must be under 5MB");
      return;
    }

    setResumeFileName(file.name);
    setUploading("resume");
    setError("");
    setSuccessMessage("");

    try {
      const res = await aiService.uploadResume(file);

      if (res.data.success) {
        setResumeText(res.data.data.text);
        setSuccessMessage(
          `✓ Resume uploaded successfully! Extracted ${res.data.data.text.length} characters from ${res.data.data.pages} page(s).`,
        );
      } else {
        throw new Error(res.data.message || "Failed to upload resume");
      }
    } catch (err) {
      console.error("Resume upload error:", err);
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to process resume PDF";
      setError(errorMsg);
      setResumeFileName("");
      setResumeText("");
    } finally {
      setUploading("");
    }
  };

  const handleJDUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf" && file.type !== "text/plain") {
      setError("Please upload a PDF or TXT file for job description");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Job description file size must be under 2MB");
      return;
    }

    setJdFileName(file.name);
    setUploading("jd");
    setError("");
    setSuccessMessage("");

    try {
      if (file.type === "text/plain") {
        const text = await file.text();
        setJobDescription(text);
        setSuccessMessage(
          `✓ Job description uploaded successfully! ${text.length} characters loaded.`,
        );
      } else {
        const res = await aiService.uploadResume(file); // Reuse same endpoint

        if (res.data.success) {
          setJobDescription(res.data.data.text);
          setSuccessMessage(
            `✓ Job description uploaded successfully! Extracted ${res.data.data.text.length} characters.`,
          );
        } else {
          throw new Error(
            res.data.message || "Failed to upload job description",
          );
        }
      }
    } catch (err) {
      console.error("JD upload error:", err);
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to process job description";
      setError(errorMsg);
      setJdFileName("");
      setJobDescription("");
    } finally {
      setUploading("");
    }
  };

  // Analysis handlers
  const handleBasicAnalysis = async () => {
    if (!resumeText || resumeText.trim().length < 50) {
      setError(
        "Please upload a resume or paste at least 50 characters of text",
      );
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMessage("");
    const startTime = Date.now();

    try {
      const res = await aiService.analyzeResume(resumeText);

      if (res.data.success) {
        setBasicAnalysis(res.data.data);
        setActiveTab("basic");
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        setAnalysisTime(duration);
        setSuccessMessage(
          `✓ Analysis complete! Your resume scored ${res.data.data.overallScore}/100 (analyzed in ${duration}s)`,
        );
      } else {
        throw new Error(res.data.message || "Analysis failed");
      }
    } catch (err) {
      console.error("Basic analysis error:", err);
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to analyze resume. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleJDComparison = async () => {
    if (!resumeText || resumeText.trim().length < 50) {
      setError("Please upload a resume first");
      return;
    }

    if (!jobDescription || jobDescription.trim().length < 50) {
      setError("Please provide a job description (minimum 50 characters)");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMessage("");
    const startTime = Date.now();

    try {
      const res = await aiService.analyzeResumeWithJD(
        resumeText,
        jobDescription,
      );

      if (res.data.success) {
        setJdAnalysis(res.data.data);
        setActiveTab("jd-compare");
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);
        setAnalysisTime(duration);
        setSuccessMessage(
          `✓ JD comparison complete! Match score: ${res.data.data.overallMatch}% (analyzed in ${duration}s)`,
        );
      } else {
        throw new Error(res.data.message || "Comparison failed");
      }
    } catch (err) {
      console.error("JD comparison error:", err);
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to compare resume with job description. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setResumeText("");
    setJobDescription("");
    setResumeFileName("");
    setJdFileName("");
    setBasicAnalysis(null);
    setJdAnalysis(null);
    setError("");
    setActiveTab("upload");
    if (resumeFileRef.current) resumeFileRef.current.value = "";
    if (jdFileRef.current) jdFileRef.current.value = "";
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

  const _getBarColor = (score) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#3b82f6";
    if (score >= 40) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              AI Resume Analyzer & ATS Checker 🎯
            </h1>
            <p className="text-gray-600">
              Upload your resume and job description for AI-powered analysis
            </p>
          </div>
          {(basicAnalysis || jdAnalysis) && (
            <button onClick={resetAll} className="btn btn-secondary">
              <Upload className="w-5 h-5" /> New Analysis
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("upload")}
            className={`pb-3 px-4 font-semibold transition-all ${
              activeTab === "upload"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Upload className="w-4 h-4 inline mr-2" />
            Upload
          </button>
          {basicAnalysis && (
            <button
              onClick={() => setActiveTab("basic")}
              className={`pb-3 px-4 font-semibold transition-all ${
                activeTab === "basic"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <FileCheck className="w-4 h-4 inline mr-2" />
              Basic Analysis
            </button>
          )}
          {jdAnalysis && (
            <button
              onClick={() => setActiveTab("jd-compare")}
              className={`pb-3 px-4 font-semibold transition-all ${
                activeTab === "jd-compare"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Target className="w-4 h-4 inline mr-2" />
              JD Comparison
            </button>
          )}
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 animate-slideDown shadow-sm">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="text-green-800 flex-1 font-medium">
              {successMessage}
            </p>
            <button
              onClick={() => setSuccessMessage("")}
              className="ml-auto hover:bg-green-100 p-1 rounded transition-colors"
            >
              <X className="w-4 h-4 text-green-600" />
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-800 font-medium mb-2">{error}</p>
                <div className="flex gap-2">
                  {(basicAnalysis || jdAnalysis) && (
                    <button
                      onClick={() =>
                        activeTab === "basic"
                          ? handleBasicAnalysis()
                          : handleJDComparison()
                      }
                      disabled={loading}
                      className="btn btn-sm bg-red-600 hover:bg-red-700 text-white"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry Analysis
                    </button>
                  )}
                  <button
                    onClick={() => setError("")}
                    className="btn btn-sm btn-secondary"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
              <button
                onClick={() => setError("")}
                className="ml-auto hover:bg-red-100 p-1 rounded transition-colors"
              >
                <X className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === "upload" && (
          <div className="space-y-6">
            {/* Resume Upload */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  Step 1: Upload Your Resume
                </h3>
                {resumeText && (
                  <button
                    onClick={handleBasicAnalysis}
                    disabled={loading}
                    className="btn btn-primary btn-sm"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    Analyze Resume
                  </button>
                )}
              </div>

              <div
                onClick={() => resumeFileRef.current?.click()}
                className="border-2 border-dashed border-blue-300 rounded-xl p-10 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
              >
                <input
                  ref={resumeFileRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                  disabled={uploading === "resume"}
                />
                {uploading === "resume" ? (
                  <div className="flex flex-col items-center py-4">
                    <div className="relative">
                      <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                      <div className="absolute inset-0 w-12 h-12 border-4 border-blue-200 rounded-full"></div>
                    </div>
                    <p className="text-blue-600 font-semibold mb-1">
                      Processing "{resumeFileName}"...
                    </p>
                    <p className="text-sm text-gray-500">
                      Extracting text from PDF
                    </p>
                  </div>
                ) : resumeFileName ? (
                  <div className="flex flex-col items-center py-2">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-green-600 font-semibold text-lg mb-1">
                      ✓ {resumeFileName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {resumeText.length.toLocaleString()} characters extracted
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        resumeFileRef.current?.click();
                      }}
                      className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium underline"
                    >
                      Upload different file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                      <Upload className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-lg font-semibold text-gray-700 mb-1">
                      Drop your PDF resume here
                    </p>
                    <p className="text-sm text-gray-500 mb-3">
                      or click to browse
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" /> PDF only
                      </span>
                      <span>•</span>
                      <span>Max 5MB</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Resume Text Preview */}
              {resumeText && (
                <div className="mt-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Extracted Text (optional: edit if needed)
                  </label>
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    className="w-full h-40 p-3 border border-gray-300 rounded-lg font-mono text-sm"
                    placeholder="Paste resume text here or upload a PDF..."
                  />
                </div>
              )}
            </div>

            {/* Job Description Upload */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Target className="w-6 h-6 text-purple-600" />
                  Step 2: Add Job Description (Optional)
                </h3>
                {resumeText && jobDescription && (
                  <button
                    onClick={handleJDComparison}
                    disabled={loading}
                    className="btn btn-primary btn-sm"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Zap className="w-4 h-4" />
                    )}
                    Compare with JD
                  </button>
                )}
              </div>

              <div
                onClick={() => jdFileRef.current?.click()}
                className="border-2 border-dashed border-purple-300 rounded-xl p-10 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
              >
                <input
                  ref={jdFileRef}
                  type="file"
                  accept=".pdf,.txt"
                  onChange={handleJDUpload}
                  className="hidden"
                  disabled={uploading === "jd"}
                />
                {uploading === "jd" ? (
                  <div className="flex flex-col items-center py-4">
                    <div className="relative">
                      <Loader2 className="w-12 h-12 text-purple-600 animate-spin mb-4" />
                      <div className="absolute inset-0 w-12 h-12 border-4 border-purple-200 rounded-full"></div>
                    </div>
                    <p className="text-purple-600 font-semibold mb-1">
                      Processing "{jdFileName}"...
                    </p>
                    <p className="text-sm text-gray-500">
                      Extracting job description
                    </p>
                  </div>
                ) : jdFileName ? (
                  <div className="flex flex-col items-center py-2">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-green-600 font-semibold text-lg mb-1">
                      ✓ {jdFileName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {jobDescription.length.toLocaleString()} characters
                      extracted
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        jdFileRef.current?.click();
                      }}
                      className="mt-3 text-sm text-purple-600 hover:text-purple-700 font-medium underline"
                    >
                      Upload different file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-4">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                      <Target className="w-8 h-8 text-purple-600" />
                    </div>
                    <p className="text-lg font-semibold text-gray-700 mb-1">
                      Drop job description here
                    </p>
                    <p className="text-sm text-gray-500 mb-3">
                      or click to browse
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" /> PDF or TXT
                      </span>
                      <span>•</span>
                      <span>Max 2MB</span>
                    </div>
                  </div>
                )}
              </div>

              {/* JD Text Area */}
              <div className="mt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Job Description Text
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full h-40 p-3 border border-gray-300 rounded-lg text-sm"
                  placeholder="Paste job description here or upload a file..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Basic Analysis Tab */}
        {activeTab === "basic" && basicAnalysis && (
          <div className="space-y-6">
            {/* Overall Score */}
            <div className="card bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">
                    Overall Resume Score
                  </h3>
                  <p className="text-gray-600">
                    {basicAnalysis.scoreLabel || "Based on industry standards"}
                  </p>
                </div>
                <div className="text-center">
                  <div
                    className={`w-32 h-32 rounded-full bg-gradient-to-br ${getScoreGradient(
                      basicAnalysis.overallScore,
                    )} flex items-center justify-center shadow-xl`}
                  >
                    <div className="text-5xl font-bold text-white">
                      {basicAnalysis.overallScore}
                    </div>
                  </div>
                  <p
                    className={`text-sm mt-2 font-semibold ${getScoreColor(
                      basicAnalysis.overallScore,
                    )}`}
                  >
                    {basicAnalysis.scoreLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Section Analysis */}
            {basicAnalysis.sections && basicAnalysis.sections.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-bold mb-6">Section Breakdown</h3>
                <div className="space-y-4">
                  {basicAnalysis.sections.map((section, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{section.name}</span>
                          {section.status === "complete" && (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          )}
                          {section.status === "needs-work" && (
                            <AlertCircle className="w-5 h-5 text-orange-600" />
                          )}
                        </div>
                        <span
                          className={`text-sm font-bold ${getScoreColor(
                            section.score,
                          )}`}
                        >
                          {section.score}%
                        </span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className={`h-2 rounded-full bg-gradient-to-r ${getScoreGradient(
                            section.score,
                          )}`}
                          style={{ width: `${section.score}%` }}
                        ></div>
                      </div>
                      {section.feedback && (
                        <p className="text-sm text-gray-600 mt-2">
                          {section.feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ATS Score */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-xl font-bold mb-4">
                  <ShieldCheck className="w-6 h-6 inline mr-2 text-green-600" />
                  ATS Compatibility
                </h3>
                <div className="text-center">
                  <div
                    className={`inline-block text-6xl font-bold ${getScoreColor(
                      basicAnalysis.atsScore,
                    )} mb-4`}
                  >
                    {basicAnalysis.atsScore}%
                  </div>
                  <div className="bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full bg-gradient-to-r ${getScoreGradient(
                        basicAnalysis.atsScore,
                      )}`}
                      style={{ width: `${basicAnalysis.atsScore}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-4">
                    {basicAnalysis.atsScore >= 80
                      ? "✓ Your resume is highly ATS-friendly!"
                      : basicAnalysis.atsScore >= 60
                        ? "⚠ Your resume needs some ATS improvements"
                        : "⚠ Your resume may not pass ATS screening"}
                  </p>
                </div>
              </div>

              {/* Keywords */}
              {basicAnalysis.keywords && (
                <div className="card">
                  <h3 className="text-xl font-bold mb-4">
                    <Sparkles className="w-6 h-6 inline mr-2 text-yellow-600" />
                    Keywords Analysis
                  </h3>
                  <div className="space-y-4">
                    {basicAnalysis.keywords.found &&
                      basicAnalysis.keywords.found.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-green-700 mb-2">
                            ✓ Found ({basicAnalysis.keywords.found.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {basicAnalysis.keywords.found
                              .slice(0, 10)
                              .map((kw, i) => (
                                <span
                                  key={i}
                                  className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold"
                                >
                                  {kw}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                    {basicAnalysis.keywords.missing &&
                      basicAnalysis.keywords.missing.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-red-700 mb-2">
                            ⚠ Missing ({basicAnalysis.keywords.missing.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {basicAnalysis.keywords.missing
                              .slice(0, 10)
                              .map((kw, i) => (
                                <span
                                  key={i}
                                  className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold"
                                >
                                  {kw}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>

            {/* Suggestions */}
            {basicAnalysis.suggestions &&
              basicAnalysis.suggestions.length > 0 && (
                <div className="card">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Lightbulb className="w-6 h-6 text-yellow-500" />
                    AI-Powered Improvement Suggestions
                  </h3>
                  <div className="space-y-4">
                    {basicAnalysis.suggestions.map((suggestion, index) => (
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
                            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-4 ${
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
              )}

            {/* Strengths */}
            {basicAnalysis.strengths && basicAnalysis.strengths.length > 0 && (
              <div className="card bg-green-50">
                <h3 className="text-xl font-bold mb-4 text-green-800">
                  <Award className="w-6 h-6 inline mr-2" />
                  Your Strengths
                </h3>
                <ul className="space-y-2">
                  {basicAnalysis.strengths.map((strength, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-green-800"
                    >
                      <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* JD Comparison Tab */}
        {activeTab === "jd-compare" && jdAnalysis && (
          <div className="space-y-6">
            {/* Match Score */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200">
                <h3 className="text-xl font-bold mb-4">Overall Match Score</h3>
                <div className="text-center">
                  <div
                    className={`inline-block w-40 h-40 rounded-full bg-gradient-to-br ${getScoreGradient(
                      jdAnalysis.overallMatch,
                    )} flex items-center justify-center shadow-xl`}
                  >
                    <div className="text-6xl font-bold text-white">
                      {jdAnalysis.overallMatch}
                    </div>
                  </div>
                  <p
                    className={`text-lg mt-4 font-bold ${getScoreColor(
                      jdAnalysis.overallMatch,
                    )}`}
                  >
                    {jdAnalysis.matchLabel}
                  </p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
                <h3 className="text-xl font-bold mb-4">
                  <ShieldCheck className="w-6 h-6 inline mr-2" />
                  ATS Score for This Job
                </h3>
                <div className="text-center">
                  <div
                    className={`inline-block text-7xl font-bold ${getScoreColor(
                      jdAnalysis.atsScore,
                    )} mb-4`}
                  >
                    {jdAnalysis.atsScore}%
                  </div>
                  <div className="bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full bg-gradient-to-r ${getScoreGradient(
                        jdAnalysis.atsScore,
                      )}`}
                      style={{ width: `${jdAnalysis.atsScore}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-4 font-semibold">
                    {jdAnalysis.atsScore >= 80
                      ? "Excellent ATS compatibility for this role!"
                      : jdAnalysis.atsScore >= 60
                        ? "Good ATS fit with room for improvement"
                        : "May need significant optimization for ATS"}
                  </p>
                </div>
              </div>
            </div>

            {/* Match Analysis */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Keyword Match */}
              {jdAnalysis.keywordMatch && (
                <div className="card">
                  <h3 className="text-xl font-bold mb-4">
                    <Target className="w-6 h-6 inline mr-2 text-blue-600" />
                    Keyword Match: {jdAnalysis.keywordMatch.matchPercentage}%
                  </h3>
                  <div className="space-y-4">
                    {jdAnalysis.keywordMatch.found &&
                      jdAnalysis.keywordMatch.found.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-green-700 mb-2">
                            ✓ Found ({jdAnalysis.keywordMatch.found.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {jdAnalysis.keywordMatch.found.map((kw, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    {jdAnalysis.keywordMatch.missing &&
                      jdAnalysis.keywordMatch.missing.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-red-700 mb-2">
                            ⚠ Missing ({jdAnalysis.keywordMatch.missing.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {jdAnalysis.keywordMatch.missing.map((kw, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Skills Match */}
              {jdAnalysis.skillsMatch && (
                <div className="card">
                  <h3 className="text-xl font-bold mb-4">
                    <Award className="w-6 h-6 inline mr-2 text-purple-600" />
                    Skills Match: {jdAnalysis.skillsMatch.matchPercentage}%
                  </h3>
                  <div className="space-y-4">
                    {jdAnalysis.skillsMatch.matched &&
                      jdAnalysis.skillsMatch.matched.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-green-700 mb-2">
                            ✓ Matched ({jdAnalysis.skillsMatch.matched.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {jdAnalysis.skillsMatch.matched.map((skill, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    {jdAnalysis.skillsMatch.missing &&
                      jdAnalysis.skillsMatch.missing.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-orange-700 mb-2">
                            ⚠ Missing ({jdAnalysis.skillsMatch.missing.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {jdAnalysis.skillsMatch.missing.map((skill, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-semibold"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    {jdAnalysis.skillsMatch.recommended &&
                      jdAnalysis.skillsMatch.recommended.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-blue-700 mb-2">
                            💡 Recommended (
                            {jdAnalysis.skillsMatch.recommended.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {jdAnalysis.skillsMatch.recommended.map(
                              (skill, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold"
                                >
                                  {skill}
                                </span>
                              ),
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>

            {/* Experience & Education Match */}
            <div className="grid md:grid-cols-2 gap-6">
              {jdAnalysis.experienceMatch && (
                <div className="card">
                  <h3 className="text-xl font-bold mb-4">Experience Match</h3>
                  <div className="text-center mb-4">
                    <div
                      className={`text-5xl font-bold ${getScoreColor(
                        jdAnalysis.experienceMatch.score,
                      )}`}
                    >
                      {jdAnalysis.experienceMatch.score}%
                    </div>
                  </div>
                  <div className="bg-gray-200 rounded-full h-3 mb-4">
                    <div
                      className={`h-3 rounded-full bg-gradient-to-r ${getScoreGradient(
                        jdAnalysis.experienceMatch.score,
                      )}`}
                      style={{ width: `${jdAnalysis.experienceMatch.score}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-700">
                    {jdAnalysis.experienceMatch.feedback}
                  </p>
                </div>
              )}

              {jdAnalysis.educationMatch && (
                <div className="card">
                  <h3 className="text-xl font-bold mb-4">Education Match</h3>
                  <div className="text-center mb-4">
                    <div
                      className={`text-5xl font-bold ${getScoreColor(
                        jdAnalysis.educationMatch.score,
                      )}`}
                    >
                      {jdAnalysis.educationMatch.score}%
                    </div>
                  </div>
                  <div className="bg-gray-200 rounded-full h-3 mb-4">
                    <div
                      className={`h-3 rounded-full bg-gradient-to-r ${getScoreGradient(
                        jdAnalysis.educationMatch.score,
                      )}`}
                      style={{ width: `${jdAnalysis.educationMatch.score}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-700">
                    {jdAnalysis.educationMatch.feedback}
                  </p>
                </div>
              )}
            </div>

            {/* Priority Suggestions */}
            {jdAnalysis.suggestions && jdAnalysis.suggestions.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-yellow-500" />
                  Priority Improvements for This Job
                </h3>
                <div className="space-y-4">
                  {jdAnalysis.suggestions.map((suggestion, index) => (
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
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">
                              {suggestion.title}
                            </h4>
                            {suggestion.priority && (
                              <span className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded text-xs font-semibold">
                                P{suggestion.priority}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-700">
                            {suggestion.description}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            suggestion.impact === "High"
                              ? "bg-red-100 text-red-700"
                              : suggestion.impact === "Medium"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {suggestion.impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Improvements */}
            {jdAnalysis.improvements && jdAnalysis.improvements.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <ArrowRight className="w-6 h-6 text-blue-600" />
                  Section-by-Section Improvements
                </h3>
                <div className="space-y-6">
                  {jdAnalysis.improvements.map((improvement, index) => (
                    <div
                      key={index}
                      className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-blue-900">
                          {improvement.section}
                        </h4>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            improvement.impact === "High"
                              ? "bg-red-100 text-red-700"
                              : improvement.impact === "Medium"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {improvement.impact}
                        </span>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-semibold text-red-700 mb-1">
                            ⚠ Current:
                          </p>
                          <p className="text-sm text-gray-700">
                            {improvement.current}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-green-700 mb-1">
                            ✓ Suggested:
                          </p>
                          <p className="text-sm text-gray-700">
                            {improvement.suggested}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths */}
            {jdAnalysis.strengths && jdAnalysis.strengths.length > 0 && (
              <div className="card bg-green-50">
                <h3 className="text-xl font-bold mb-4 text-green-800">
                  <Award className="w-6 h-6 inline mr-2" />
                  Your Strengths for This Role
                </h3>
                <ul className="grid md:grid-cols-2 gap-2">
                  {jdAnalysis.strengths.map((strength, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-green-800"
                    >
                      <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Summary */}
            {jdAnalysis.summary && (
              <div className="card bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
                <h3 className="text-xl font-bold mb-4 text-purple-900">
                  <Sparkles className="w-6 h-6 inline mr-2" />
                  AI Summary
                </h3>
                <p className="text-gray-800 leading-relaxed">
                  {jdAnalysis.summary}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
