import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { aiService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";

// ─── constants ───────────────────────────────────────────────────────────────

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

const ACCEPTED =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const CHECK_ITEMS = [
  "ATS Compatibility",
  "Contact Information",
  "Quantifying Impact",
  "Action Verbs",
  "Spelling & Grammar",
  "Section Structure",
  "Keyword Density",
  "Formatting Quality",
];

// ─── file validation ─────────────────────────────────────────────────────────

function validateFile(file) {
  const validType =
    file.type === "application/pdf" ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.name.toLowerCase().endsWith(".pdf") ||
    file.name.toLowerCase().endsWith(".docx");

  if (!validType) return "Only PDF and DOCX files are accepted.";
  if (file.size > MAX_BYTES) return "File size must be 2 MB or smaller.";
  return null;
}

// ─── Animated resume illustration ────────────────────────────────────────────

function AnimatedResume() {
  return (
    <div className="relative flex items-center justify-center py-8">
      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-72"
      >
        {/* Resume card */}
        <div className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl">
          {/* Avatar + name placeholder */}
          <div className="mb-5 flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 shadow" />
            <div className="flex-1">
              <div className="mb-1.5 h-3 w-28 rounded-full bg-gray-200" />
              <div className="h-2 w-20 rounded-full bg-gray-100" />
            </div>
          </div>

          {/* Paragraph lines */}
          <div className="mb-5 space-y-2">
            <div className="h-2 w-full rounded-full bg-gray-200" />
            <div className="h-2 w-5/6 rounded-full bg-gray-200" />
            <div className="h-2 w-4/6 rounded-full bg-gray-200" />
          </div>

          {/* Checklist */}
          <div className="space-y-2.5">
            {CHECK_ITEMS.map((item, idx) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.22, duration: 0.35 }}
                className="flex items-center gap-2.5"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    delay: 0.5 + idx * 0.22,
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                  }}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 shadow-sm"
                >
                  <CheckCircle2 className="h-3 w-3 text-white" />
                </motion.div>
                <span className="text-xs font-medium text-slate-600">
                  {item}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Glowing scan line */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent"
            animate={{ top: ["8%", "95%"] }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: "easeInOut",
              repeatType: "reverse",
            }}
          />
        </div>

        {/* Score badge */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 2.2, type: "spring", stiffness: 220 }}
          className="absolute -bottom-5 -right-5 rounded-2xl bg-emerald-500 px-4 py-2.5 shadow-xl"
        >
          <p className="text-[11px] font-semibold text-emerald-100">AI Score</p>
          <p className="text-2xl font-black leading-none text-white">92/100</p>
        </motion.div>

        {/* Floating orbs */}
        {[
          { style: { top: "-12px", left: "-12px" }, delay: 0.2 },
          { style: { top: "30%", right: "-18px" }, delay: 0.9 },
          { style: { bottom: "22%", left: "-18px" }, delay: 1.6 },
        ].map((orb, i) => (
          <motion.div
            key={i}
            className="absolute h-3 w-3 rounded-full bg-violet-400"
            style={orb.style}
            animate={{ scale: [1, 1.6, 1], opacity: [0.6, 1, 0.6] }}
            transition={{
              duration: 2,
              delay: orb.delay,
              repeat: Infinity,
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function ResumeChecker() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState("idle"); // idle | uploading | analyzing

  const processFile = useCallback(
    async (file) => {
      const err = validateFile(file);
      if (err) {
        setError(err);
        return;
      }

      setError("");
      setFileName(file.name);

      try {
        setStep("uploading");
        const uploadRes = await aiService.uploadResume(file);
        if (!uploadRes?.data?.success) {
          throw new Error(uploadRes?.data?.message || "Upload failed");
        }
        const resumeText = uploadRes.data.data.text;

        setStep("analyzing");
        const analysisRes = await aiService.analyzeResume(resumeText);
        if (!analysisRes?.data?.success) {
          throw new Error(analysisRes?.data?.message || "Analysis failed");
        }

        navigate("/dashboard/student/resume-report", {
          state: {
            analysis: analysisRes.data.data,
            filename: file.name,
            resumeText,
          },
        });
      } catch (e) {
        setError(
          e?.response?.data?.message ||
            e?.message ||
            "Something went wrong. Please try again.",
        );
        setStep("idle");
      }
    },
    [navigate],
  );

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // reset input so same file can be reselected
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const isLoading = step !== "idle";

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        <div className="flex min-h-[calc(100vh-4rem)] items-center">
          <div className="grid w-full grid-cols-1 items-center gap-16 py-12 lg:grid-cols-2">
            {/* ──────── Left — Upload ──────── */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <p className="mb-3 text-sm font-bold uppercase tracking-widest text-indigo-600">
                Resume Checker
              </p>

              <h1 className="mb-5 text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl xl:text-6xl">
                Is your resume
                <br />
                good enough?
              </h1>

              <p className="mb-8 max-w-md text-base leading-relaxed text-slate-500">
                A free and fast AI resume checker doing 16 crucial checks to
                ensure your resume is ready to perform and get you interview
                callbacks.
              </p>

              {/* Drop zone */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Upload resume"
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => !isLoading && fileInputRef.current?.click()}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  !isLoading &&
                  fileInputRef.current?.click()
                }
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
                  isDragging
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-300 bg-white hover:border-emerald-400 hover:bg-emerald-50/30"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED}
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isLoading}
                />

                {isLoading ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
                    <p className="text-base font-semibold text-slate-700">
                      {step === "uploading"
                        ? "Extracting resume text…"
                        : "AI is analyzing your resume…"}
                    </p>
                    <p className="text-sm text-slate-500">
                      {step === "analyzing"
                        ? "Running 16 ATS checks — this may take a moment"
                        : "Please wait"}
                    </p>
                  </div>
                ) : fileName ? (
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="h-12 w-12 text-emerald-500" />
                    <p className="font-semibold text-slate-700">{fileName}</p>
                    <p className="text-sm text-emerald-600">
                      Click here or drag a new file to replace
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <Upload className="h-12 w-12 text-slate-300" />
                    <p className="text-base font-semibold text-slate-700">
                      Drop your resume here or choose a file
                    </p>
                    <p className="text-sm text-slate-400">
                      PDF &amp; DOCX only. Max 2MB file size.
                    </p>
                  </div>
                )}
              </div>

              {/* Upload button */}
              <button
                onClick={() => !isLoading && fileInputRef.current?.click()}
                disabled={isLoading}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-4 text-base font-bold text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
                Upload Your Resume
              </button>

              <p className="mt-3 text-center text-sm text-slate-400">
                <ShieldCheck className="mr-1 inline h-4 w-4 text-emerald-500" />
                Privacy guaranteed
              </p>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </motion.div>

            {/* ──────── Right — Animated illustration ──────── */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="hidden lg:flex items-center justify-center"
            >
              <AnimatedResume />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
