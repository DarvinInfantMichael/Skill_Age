import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { aiService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";

// ─── helpers ────────────────────────────────────────────────────────────────

function scoreTextColor(score) {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

function scoreStroke(score) {
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#f59e0b";
  return "#ef4444";
}

function suggestionBorder(type) {
  if (type === "critical") return "border-red-200";
  if (type === "warning") return "border-amber-200";
  return "border-emerald-200";
}

function suggestionBadge(type) {
  if (type === "critical") return "bg-red-100 text-red-700 border-red-200";
  if (type === "warning") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-emerald-100 text-emerald-700 border-emerald-200";
}

function SuggestionIcon({ type }) {
  if (type === "critical")
    return <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />;
  if (type === "warning")
    return <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />;
  return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />;
}

function SectionStatusIcon({ status }) {
  if (status === "complete" || status === "good")
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />;
  if (status === "needs-work")
    return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />;
  return <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />;
}

// ─── Circular SVG gauge ──────────────────────────────────────────────────────

function CircularScore({ score, size = 150 }) {
  const sw = 12;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, score)) / 100) * circ;
  const color = scoreStroke(score);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={sw}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className={`text-3xl font-black leading-none ${scoreTextColor(score)}`}
        >
          {score}
        </motion.span>
        <span className="text-xs font-medium text-slate-400">/ 100</span>
      </div>
    </div>
  );
}

// ─── Animated category bar ───────────────────────────────────────────────────

function CategoryBar({ label, score }) {
  const barColor =
    score >= 80
      ? "bg-emerald-500"
      : score >= 60
        ? "bg-amber-400"
        : "bg-red-400";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className={`font-bold ${scoreTextColor(score)}`}>{score}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <motion.div
          className={`h-2 rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        />
      </div>
    </div>
  );
}

// ─── Expandable suggestion card ──────────────────────────────────────────────

function SuggestionCard({ item, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const labelText =
    item.type === "critical"
      ? "Critical"
      : item.type === "warning"
        ? "Needs Attention"
        : "Looks Good";

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-white shadow-sm ${suggestionBorder(item.type)}`}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <SuggestionIcon type={item.type} />
          <div>
            <p className="font-semibold text-slate-800">{item.title}</p>
            <span
              className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${suggestionBadge(item.type)}`}
            >
              {labelText}
              {item.impact ? ` · ${item.impact} Impact` : ""}
            </span>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <p className="border-t border-gray-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Expandable section breakdown card ──────────────────────────────────────

function SectionCard({ section }) {
  const [open, setOpen] = useState(false);
  const { name, score, status, feedback } = section;
  const badge =
    score >= 80
      ? "bg-emerald-100 text-emerald-700"
      : score >= 60
        ? "bg-amber-100 text-amber-700"
        : "bg-red-100 text-red-700";

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <SectionStatusIcon status={status} />
          <span className="font-semibold text-slate-800">{name}</span>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge}`}
          >
            {score}%
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="border-t border-gray-100 px-5 py-3 text-sm leading-relaxed text-slate-600">
              {feedback}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Category score computation ──────────────────────────────────────────────

function computeCategories(analysis) {
  const { sections = [], atsScore, keywords } = analysis;

  const avg = (names) => {
    const hits = sections.filter((s) =>
      names.some((n) => s.name?.toLowerCase().includes(n.toLowerCase())),
    );
    if (!hits.length) return null;
    return Math.round(
      hits.reduce((sum, s) => sum + (s.score ?? 0), 0) / hits.length,
    );
  };

  const allAvg = Math.round(
    sections.reduce((sum, s) => sum + (s.score ?? 0), 0) /
      Math.max(1, sections.length),
  );

  const contentScore =
    avg([
      "experience",
      "summary",
      "objective",
      "profile",
      "projects",
      "certifications",
    ]) ?? allAvg;

  const tailoring = (() => {
    if (!keywords) return null;
    const found = keywords.found?.length ?? 0;
    const total = found + (keywords.missing?.length ?? 0);
    return total > 0 ? Math.round((found / total) * 100) : null;
  })();

  return [
    { label: "Content", score: contentScore },
    { label: "Sections", score: allAvg },
    { label: "ATS Essentials", score: atsScore ?? 0 },
    ...(tailoring !== null ? [{ label: "Tailoring", score: tailoring }] : []),
  ];
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function ResumeReport() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [recheckLoading, setRecheckLoading] = useState(false);
  const [recheckError, setRecheckError] = useState("");

  const { analysis, filename, resumeText } = state ?? {};

  /* Guard — redirect if no data */
  if (!analysis) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="student" menuItems={studentMenuItems} />
        <div className="dashboard-content flex items-center justify-center">
          <div className="text-center">
            <p className="mb-4 text-lg text-slate-600">
              No resume analysis found.
            </p>
            <button
              onClick={() => navigate("/dashboard/student/resume")}
              className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-600"
            >
              Upload a Resume
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    overallScore,
    scoreLabel,
    sections = [],
    suggestions = [],
    strengths = [],
    keywords,
    summary,
  } = analysis;

  const issueCount = suggestions.filter(
    (s) => s.type === "critical" || s.type === "warning",
  ).length;

  const categories = computeCategories(analysis);

  const handleRecheck = async () => {
    if (!resumeText) {
      navigate("/dashboard/student/resume");
      return;
    }
    try {
      setRecheckLoading(true);
      setRecheckError("");
      const res = await aiService.analyzeResume(resumeText);
      if (!res?.data?.success) throw new Error("Recheck failed");
      navigate("/dashboard/student/resume-report", {
        replace: true,
        state: { analysis: res.data.data, filename, resumeText },
      });
    } catch (e) {
      setRecheckError(
        e?.response?.data?.message || e?.message || "Recheck failed",
      );
    } finally {
      setRecheckLoading(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      "RESUME ANALYSIS REPORT",
      `File: ${filename ?? "resume"}`,
      `Overall Score: ${overallScore}/100 — ${scoreLabel}`,
      `ATS Score: ${analysis.atsScore ?? "N/A"}`,
      "",
      "SUMMARY",
      summary ?? "",
      "",
      "SECTION SCORES",
      ...sections.map(
        (s) => `  ${s.name}: ${s.score}% (${s.status}) — ${s.feedback}`,
      ),
      "",
      "SUGGESTIONS",
      ...suggestions.map(
        (s) =>
          `  [${(s.type ?? "info").toUpperCase()}] ${s.title}: ${s.description}`,
      ),
      "",
      "STRENGTHS",
      ...strengths.map((s) => `  • ${s}`),
      "",
      keywords
        ? `KEYWORDS FOUND: ${(keywords.found ?? []).join(", ")}\nKEYWORDS MISSING: ${(keywords.missing ?? []).join(", ")}`
        : "",
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resume-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* ── Header bar ── */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Resume Report
            </h1>
            {filename && (
              <p className="mt-0.5 text-sm text-slate-500">{filename}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate("/dashboard/student/resume")}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-gray-50"
            >
              <Upload className="h-4 w-4" />
              Upload Another
            </button>

            <button
              onClick={handleRecheck}
              disabled={recheckLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-100 disabled:opacity-60"
            >
              {recheckLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Recheck Resume
            </button>

            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600"
            >
              <Download className="h-4 w-4" />
              Download Report
            </button>
          </div>
        </div>

        {recheckError && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {recheckError}
          </div>
        )}

        {/* ── Two-column layout ── */}
        <div className="grid gap-6 lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr]">
          {/* ──────────── LEFT — Score Panel ──────────── */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-5"
          >
            {/* Score card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
              <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
                Your Score
              </p>
              <div className="flex justify-center">
                <CircularScore score={overallScore} />
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className={`mt-3 text-lg font-bold ${scoreTextColor(overallScore)}`}
              >
                {scoreLabel}
              </motion.p>
              <p className="mt-1 text-sm text-slate-500">
                {issueCount} issue{issueCount !== 1 ? "s" : ""} found
              </p>
              {summary && (
                <p className="mt-4 border-t border-gray-100 pt-4 text-left text-xs leading-relaxed text-slate-500">
                  {summary}
                </p>
              )}
            </div>

            {/* Category scores */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
                Category Scores
              </p>
              <div className="space-y-4">
                {categories.map((cat) => (
                  <CategoryBar
                    key={cat.label}
                    label={cat.label}
                    score={cat.score}
                  />
                ))}
              </div>
            </div>

            {/* Strengths */}
            {strengths.length > 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                  Strengths
                </p>
                <ul className="space-y-2">
                  {strengths.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-600"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Keywords summary */}
            {keywords &&
              ((keywords.found?.length ?? 0) > 0 ||
                (keywords.missing?.length ?? 0) > 0) && (
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                    Keywords
                  </p>

                  {(keywords.found?.length ?? 0) > 0 && (
                    <div className="mb-3">
                      <p className="mb-1.5 text-xs font-semibold text-emerald-600">
                        Found ({keywords.found.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {keywords.found.slice(0, 8).map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {(keywords.missing?.length ?? 0) > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-semibold text-red-500">
                        Missing ({keywords.missing.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {keywords.missing.slice(0, 8).map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
          </motion.aside>

          {/* ──────────── RIGHT — Analysis & Recommendations ──────────── */}
          <motion.main
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            {/* Suggestions */}
            {suggestions.length > 0 && (
              <section>
                <h2 className="mb-3 text-lg font-bold text-slate-800">
                  Analysis &amp; Recommendations
                </h2>
                <div className="space-y-3">
                  {suggestions.map((item, idx) => (
                    <SuggestionCard
                      key={`${item.title}-${idx}`}
                      item={item}
                      defaultOpen={idx === 0}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Section breakdown */}
            {sections.length > 0 && (
              <section>
                <h2 className="mb-3 text-lg font-bold text-slate-800">
                  Section Breakdown
                </h2>
                <div className="space-y-3">
                  {sections.map((sec, idx) => (
                    <SectionCard key={`${sec.name}-${idx}`} section={sec} />
                  ))}
                </div>
              </section>
            )}

            {/* Full keyword analysis */}
            {keywords &&
              ((keywords.found?.length ?? 0) > 0 ||
                (keywords.missing?.length ?? 0) > 0) && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 text-lg font-bold text-slate-800">
                    Keyword Analysis
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 text-sm font-semibold text-emerald-600">
                        ✅ Keywords Found ({keywords.found?.length ?? 0})
                      </p>
                      <ul className="space-y-1">
                        {(keywords.found ?? []).map((kw) => (
                          <li key={kw} className="text-sm text-slate-600">
                            • {kw}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-2 text-sm font-semibold text-red-500">
                        ⚠️ Missing Keywords ({keywords.missing?.length ?? 0})
                      </p>
                      <ul className="space-y-1">
                        {(keywords.missing ?? []).map((kw) => (
                          <li key={kw} className="text-sm text-slate-600">
                            • {kw}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              )}
          </motion.main>
        </div>
      </div>
    </div>
  );
}
