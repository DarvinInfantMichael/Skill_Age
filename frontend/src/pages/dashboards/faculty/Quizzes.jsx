import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  Plus, Trash2, Eye, BookOpen, Clock, Award, Users, X, Check, AlertCircle,
  ChevronDown, ChevronUp, ToggleLeft, ToggleRight,
} from "lucide-react";
import { facultyMenuItems } from "../../../constants/facultyMenu";
import { quizService, courseService } from "../../../services";

const emptyQuestion = () => ({
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: "",
  difficulty: "medium",
  topic: "",
});

export default function FacultyQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [expandedQuiz, setExpandedQuiz] = useState(null);
  const [results, setResults] = useState({});

  const [form, setForm] = useState({
    title: "",
    description: "",
    course: "",
    timeLimit: 30,
    passingScore: 60,
    isPublished: false,
    questions: [emptyQuestion()],
  });

  useEffect(() => {
    Promise.all([
      quizService.getAll().catch(() => ({ data: { data: [] } })),
      courseService.getAll().catch(() => ({ data: { data: [] } })),
    ]).then(([qRes, cRes]) => {
      setQuizzes(qRes.data.data || []);
      setCourses(cRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const flash = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => isError ? setError("") : setSuccess(""), 3000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (form.questions.some((q) => !q.question.trim() || q.options.some((o) => !o.trim()))) {
      flash("All questions and options must be filled in.", true);
      return;
    }
    try {
      setSaving(true);
      await quizService.create(form);
      const res = await quizService.getAll();
      setQuizzes(res.data.data || []);
      setShowModal(false);
      setForm({ title: "", description: "", course: "", timeLimit: 30, passingScore: 60, isPublished: false, questions: [emptyQuestion()] });
      flash("Quiz created!");
    } catch (err) {
      flash(err.response?.data?.message || "Failed to create quiz", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this quiz?")) return;
    try {
      await quizService.delete(id);
      setQuizzes((prev) => prev.filter((q) => q._id !== id));
      flash("Quiz deleted");
    } catch {
      flash("Failed to delete", true);
    }
  };

  const handleTogglePublish = async (quiz) => {
    try {
      await quizService.update(quiz._id, { isPublished: !quiz.isPublished });
      setQuizzes((prev) => prev.map((q) => q._id === quiz._id ? { ...q, isPublished: !q.isPublished } : q));
      flash(quiz.isPublished ? "Quiz unpublished" : "Quiz published!");
    } catch {
      flash("Failed to update", true);
    }
  };

  const loadResults = async (quizId) => {
    if (results[quizId]) { setExpandedQuiz(expandedQuiz === quizId ? null : quizId); return; }
    try {
      const res = await quizService.getResults(quizId);
      setResults((prev) => ({ ...prev, [quizId]: res.data.data || [] }));
      setExpandedQuiz(quizId);
    } catch { flash("Failed to load results", true); }
  };

  const addQuestion = () => setForm((f) => ({ ...f, questions: [...f.questions, emptyQuestion()] }));
  const removeQuestion = (i) => setForm((f) => ({ ...f, questions: f.questions.filter((_, qi) => qi !== i) }));
  const updateQuestion = (i, field, value) => setForm((f) => {
    const qs = [...f.questions];
    qs[i] = { ...qs[i], [field]: value };
    return { ...f, questions: qs };
  });
  const updateOption = (qi, oi, value) => setForm((f) => {
    const qs = [...f.questions];
    const opts = [...qs[qi].options];
    opts[oi] = value;
    qs[qi] = { ...qs[qi], options: opts };
    return { ...f, questions: qs };
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={facultyMenuItems} />
      <div className="dashboard-content">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Quizzes & Assessments</h1>
            <p className="text-sm text-slate-400">Create and manage quizzes for your courses</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors">
            <Plus className="w-4 h-4" /> Create Quiz
          </button>
        </div>

        {success && <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700"><Check className="w-4 h-4" /> {success}</div>}
        {error && <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700"><AlertCircle className="w-4 h-4" /> {error}</div>}

        {loading ? (
          <div className="text-center py-12"><div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" /></div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <BookOpen className="w-12 h-12 mx-auto text-gray-200 mb-3" />
            <p className="text-slate-500 text-sm">No quizzes yet. Create your first quiz!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-slate-800">{quiz.title}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${quiz.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                          {quiz.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                      {quiz.course && <p className="text-xs text-slate-400">{quiz.course.code} — {quiz.course.name}</p>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button onClick={() => handleTogglePublish(quiz)} title={quiz.isPublished ? "Unpublish" : "Publish"}
                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-slate-400 hover:text-indigo-600">
                        {quiz.isPublished ? <ToggleRight className="w-5 h-5 text-emerald-500" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>
                      <button onClick={() => loadResults(quiz._id)} title="View Results"
                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-slate-400 hover:text-blue-600">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(quiz._id)} title="Delete"
                        className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-slate-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {quiz.questions?.length || 0} questions</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {quiz.timeLimit} min</span>
                    <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> Pass: {quiz.passingScore}%</span>
                  </div>
                </div>

                {expandedQuiz === quiz._id && results[quiz._id] && (
                  <div className="border-t border-gray-100 p-5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
                      Student Results ({results[quiz._id].length})
                    </h4>
                    {results[quiz._id].length === 0 ? (
                      <p className="text-sm text-slate-400">No attempts yet</p>
                    ) : (
                      <div className="space-y-2">
                        {results[quiz._id].map((attempt, i) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">
                                {attempt.student?.firstName?.[0]}{attempt.student?.lastName?.[0]}
                              </div>
                              <span className="text-sm text-slate-700">{attempt.student?.firstName} {attempt.student?.lastName}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs">
                              <span className="text-slate-500">{attempt.score}/{quiz.questions?.length}</span>
                              <span className={`font-bold ${attempt.passed ? "text-emerald-600" : "text-red-600"}`}>{attempt.percentage}%</span>
                              <span className={`px-2 py-0.5 rounded-full font-semibold ${attempt.passed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                                {attempt.passed ? "Pass" : "Fail"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Quiz Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl my-4">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-slate-800">Create Quiz</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Title *</label>
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Course</label>
                  <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200">
                    <option value="">No course</option>
                    {courses.map((c) => <option key={c._id} value={c._id}>{c.code} — {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Time Limit (minutes)</label>
                  <input type="number" min="5" max="180" value={form.timeLimit} onChange={(e) => setForm({ ...form, timeLimit: +e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Passing Score (%)</label>
                  <input type="number" min="0" max="100" value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: +e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="publish" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="rounded" />
                  <label htmlFor="publish" className="text-xs font-medium text-slate-700">Publish immediately</label>
                </div>
              </div>

              {/* Questions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Questions ({form.questions.length})</h3>
                  <button type="button" onClick={addQuestion} className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </button>
                </div>
                <div className="space-y-4">
                  {form.questions.map((q, qi) => (
                    <div key={qi} className="border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-slate-600">Q{qi + 1}</span>
                        {form.questions.length > 1 && (
                          <button type="button" onClick={() => removeQuestion(qi)} className="text-red-400 hover:text-red-600">
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <input required value={q.question} onChange={(e) => updateQuestion(qi, "question", e.target.value)}
                        placeholder="Question text *"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                      <div className="space-y-2 mb-3">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input type="radio" name={`correct-${qi}`} checked={q.correctAnswer === oi}
                              onChange={() => updateQuestion(qi, "correctAnswer", oi)} className="shrink-0" />
                            <input required value={opt} onChange={(e) => updateOption(qi, oi, e.target.value)}
                              placeholder={`Option ${String.fromCharCode(65 + oi)} *`}
                              className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                          </div>
                        ))}
                      </div>
                      <input value={q.explanation} onChange={(e) => updateQuestion(qi, "explanation", e.target.value)}
                        placeholder="Explanation (optional)"
                        className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving}
                  className="flex-1 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60">
                  {saving ? "Creating…" : "Create Quiz"}
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
