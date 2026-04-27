import { useState, useEffect, useRef } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  BookOpen, Clock, CheckCircle, XCircle, Award, AlertCircle, ChevronRight,
  ArrowLeft, Check, X,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { quizService } from "../../../services";

function QuizCard({ quiz, onStart }) {
  const myAttempt = quiz.myAttempt;
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{quiz.title}</h3>
          {quiz.course && (
            <p className="text-xs text-slate-400 mt-0.5">{quiz.course.code} — {quiz.course.name}</p>
          )}
        </div>
        {myAttempt ? (
          <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${myAttempt.passed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
            {myAttempt.passed ? "Passed" : "Failed"}
          </span>
        ) : (
          <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">New</span>
        )}
      </div>

      {quiz.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{quiz.description}</p>}

      <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
        <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {quiz.questions?.length || 0} questions</span>
        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {quiz.timeLimit} min</span>
        <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> Pass: {quiz.passingScore}%</span>
      </div>

      {myAttempt ? (
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
          <div>
            <p className="text-xs text-slate-500">Your Score</p>
            <p className={`text-lg font-bold ${myAttempt.passed ? "text-emerald-600" : "text-red-600"}`}>
              {myAttempt.percentage}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Correct</p>
            <p className="text-sm font-semibold text-slate-700">{myAttempt.score}/{quiz.questions?.length || 0}</p>
          </div>
        </div>
      ) : (
        <button
          onClick={() => onStart(quiz)}
          className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Start Quiz <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

function QuizAttempt({ quiz, onFinish, onBack }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState(Array(quiz.questions.length).fill(null));
  const [timeLeft, setTimeLeft] = useState(quiz.timeLimit * 60);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [correctAnswers, setCorrectAnswers] = useState([]);
  const [explanations, setExplanations] = useState([]);
  const startTime = useRef(Date.now());
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    try {
      setSubmitting(true);
      const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
      const res = await quizService.submit(quiz._id, { answers, timeTaken });
      const data = res.data.data;
      setResult(data);
      setCorrectAnswers(data.correctAnswers || []);
      setExplanations(data.explanations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
  const q = quiz.questions[current];
  const answered = answers.filter((a) => a !== null).length;

  if (result) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className={`rounded-2xl border p-6 mb-6 text-center ${result.passed ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${result.passed ? "bg-emerald-100" : "bg-red-100"}`}>
            {result.passed ? <CheckCircle className="w-8 h-8 text-emerald-600" /> : <XCircle className="w-8 h-8 text-red-600" />}
          </div>
          <h2 className={`text-2xl font-bold mb-1 ${result.passed ? "text-emerald-700" : "text-red-700"}`}>
            {result.passed ? "Quiz Passed!" : "Quiz Failed"}
          </h2>
          <p className="text-slate-600 mb-4">
            You scored <strong>{result.score}/{result.total}</strong> ({result.percentage}%)
          </p>
          <button onClick={onFinish} className="px-6 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700">
            Back to Quizzes
          </button>
        </div>

        {/* Review answers */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Answer Review</h3>
          {quiz.questions.map((question, i) => {
            const isCorrect = answers[i] === correctAnswers[i];
            return (
              <div key={i} className={`rounded-xl border p-4 ${isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
                <div className="flex items-start gap-2 mb-3">
                  {isCorrect ? <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> : <X className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />}
                  <p className="text-sm font-medium text-slate-800">{i + 1}. {question.question}</p>
                </div>
                <div className="space-y-1.5 ml-6">
                  {question.options.map((opt, oi) => (
                    <div key={oi} className={`text-xs px-3 py-1.5 rounded-lg ${
                      oi === correctAnswers[i] ? "bg-emerald-100 text-emerald-700 font-semibold" :
                      oi === answers[i] && !isCorrect ? "bg-red-100 text-red-700" :
                      "text-slate-600"
                    }`}>
                      {oi === correctAnswers[i] && "✓ "}{opt}
                    </div>
                  ))}
                </div>
                {explanations[i] && (
                  <p className="text-xs text-slate-500 mt-2 ml-6 italic">{explanations[i]}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">{quiz.title}</h2>
          <p className="text-xs text-slate-400">Question {current + 1} of {quiz.questions.length}</p>
        </div>
        <div className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-lg ${timeLeft < 60 ? "bg-red-100 text-red-700" : "bg-gray-100 text-slate-700"}`}>
          <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-gray-100 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${((current + 1) / quiz.questions.length) * 100}%` }} />
      </div>

      {/* Question */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <p className="text-sm font-semibold text-slate-800 mb-5">{q.question}</p>
        <div className="space-y-2.5">
          {q.options.map((opt, oi) => (
            <button
              key={oi}
              onClick={() => {
                const updated = [...answers];
                updated[current] = oi;
                setAnswers(updated);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-all ${
                answers[current] === oi
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-medium"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-slate-700"
              }`}
            >
              <span className="font-semibold mr-2">{String.fromCharCode(65 + oi)}.</span> {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 disabled:opacity-40 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>
        <span className="text-xs text-slate-400">{answered}/{quiz.questions.length} answered</span>
        {current < quiz.questions.length - 1 ? (
          <button
            onClick={() => setCurrent((c) => c + 1)}
            className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            {submitting ? "Submitting…" : "Submit Quiz"}
          </button>
        )}
      </div>

      {/* Question dots */}
      <div className="flex flex-wrap gap-1.5 mt-6 justify-center">
        {quiz.questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-7 h-7 rounded-full text-xs font-semibold transition-all ${
              i === current ? "bg-indigo-600 text-white" :
              answers[i] !== null ? "bg-indigo-100 text-indigo-700" :
              "bg-gray-100 text-slate-500"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function StudentQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [error, setError] = useState("");

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const res = await quizService.getAll();
      setQuizzes(res.data.data || []);
    } catch (err) {
      setError("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchQuizzes(); }, []);

  const handleFinish = () => {
    setActiveQuiz(null);
    fetchQuizzes();
  };

  const attempted = quizzes.filter((q) => q.myAttempt);
  const pending = quizzes.filter((q) => !q.myAttempt);
  const avgScore = attempted.length > 0
    ? Math.round(attempted.reduce((s, q) => s + (q.myAttempt?.percentage || 0), 0) / attempted.length)
    : 0;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        {activeQuiz ? (
          <>
            <button
              onClick={() => setActiveQuiz(null)}
              className="mb-4 flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Quizzes
            </button>
            <QuizAttempt quiz={activeQuiz} onFinish={handleFinish} onBack={() => setActiveQuiz(null)} />
          </>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Quizzes & Assessments</h1>
              <p className="text-sm text-slate-400">Test your knowledge with course quizzes</p>
            </div>

            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "Total Quizzes", value: quizzes.length, color: "text-indigo-600" },
                { label: "Attempted", value: attempted.length, color: "text-emerald-600" },
                { label: "Avg Score", value: `${avgScore}%`, color: "text-amber-600" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm text-center">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
              </div>
            ) : quizzes.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <BookOpen className="w-12 h-12 mx-auto text-gray-200 mb-3" />
                <p className="text-slate-500 text-sm">No quizzes available yet. Check back later.</p>
              </div>
            ) : (
              <>
                {pending.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Pending ({pending.length})</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {pending.map((q) => <QuizCard key={q._id} quiz={q} onStart={setActiveQuiz} />)}
                    </div>
                  </div>
                )}
                {attempted.length > 0 && (
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Completed ({attempted.length})</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {attempted.map((q) => <QuizCard key={q._id} quiz={q} onStart={setActiveQuiz} />)}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
