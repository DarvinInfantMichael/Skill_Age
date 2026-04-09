import { useState, useEffect, useCallback } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Award,
  X,
  ChevronRight,
  User,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { assignmentService } from "../../../services";

export default function FacultyPerformance() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drillDownCourse, setDrillDownCourse] = useState(null); // for student-level detail

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/faculty" },
    { icon: BookOpen, label: "My Courses", path: "/dashboard/faculty/courses" },
    { icon: Users, label: "Students", path: "/dashboard/faculty/students" },
    {
      icon: FileText,
      label: "Assignments",
      path: "/dashboard/faculty/assignments",
    },
    {
      icon: BarChart,
      label: "Performance",
      path: "/dashboard/faculty/performance",
    },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/faculty/assistant",
    },
    { icon: Settings, label: "Settings", path: "/dashboard/faculty/settings" },
  ];

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [assignmentsRes] = await Promise.all([
        assignmentService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setAssignments(assignmentsRes.data.data || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Flatten all submissions from all assignments
  const allSubmissions = assignments.flatMap((a) =>
    (a.submissions || []).map((sub) => ({
      ...sub,
      maxScore: a.maxScore || 100,
      courseName: a.course?.name || a.courseName || "Unknown",
      submittedAt: sub.submittedAt || sub.createdAt,
    })),
  );

  const scoredSubmissions = allSubmissions.filter((s) => s.score != null);
  const totalScored = scoredSubmissions.length;

  const avgClassScore =
    totalScored > 0
      ? Math.round(
          scoredSubmissions.reduce(
            (sum, s) => sum + (s.score / s.maxScore) * 100,
            0,
          ) / totalScored,
        )
      : 0;

  const passRate =
    totalScored > 0
      ? Math.round(
          (scoredSubmissions.filter((s) => s.score >= s.maxScore * 0.6).length /
            totalScored) *
            100,
        )
      : 0;

  const topPerformers = scoredSubmissions.filter(
    (s) => s.score >= s.maxScore * 0.9,
  ).length;
  const needAttention = scoredSubmissions.filter(
    (s) => s.score < s.maxScore * 0.6,
  ).length;

  // Monthly trend: group by month
  const monthlyMap = {};
  scoredSubmissions.forEach((s) => {
    if (!s.submittedAt) return;
    const d = new Date(s.submittedAt);
    const key =
      d.toLocaleString("default", { month: "short" }) + " " + d.getFullYear();
    if (!monthlyMap[key]) monthlyMap[key] = { scores: [], date: d };
    monthlyMap[key].scores.push((s.score / s.maxScore) * 100);
  });
  const performanceData = Object.entries(monthlyMap)
    .sort(([, a], [, b]) => a.date - b.date)
    .slice(-6)
    .map(([month, { scores }]) => ({
      month: month.split(" ")[0],
      avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    }));

  // Course performance
  const courseMap = {};
  scoredSubmissions.forEach((s) => {
    if (!courseMap[s.courseName]) courseMap[s.courseName] = [];
    courseMap[s.courseName].push({ score: s.score, maxScore: s.maxScore });
  });
  const coursePerformance = Object.entries(courseMap).map(([name, subs]) => {
    const avgScore = Math.round(
      subs.reduce((sum, s) => sum + (s.score / s.maxScore) * 100, 0) /
        subs.length,
    );
    const passRate = Math.round(
      (subs.filter((s) => s.score >= s.maxScore * 0.6).length / subs.length) *
        100,
    );
    return { course: name, avgScore, passRate };
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Performance Analytics 📊
          </h1>
          <p className="text-sm text-slate-400">
            Track student performance and insights
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Avg. Class Score</span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {avgClassScore}%
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Pass Rate</span>
              <Award className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">{passRate}%</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Top Performers</span>
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">
              {topPerformers}
            </div>
            <p className="text-xs text-gray-600 mt-1">Submissions above 90%</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Need Attention</span>
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">
              {needAttention}
            </div>
            <p className="text-xs text-gray-600 mt-1">Submissions below 60%</p>
          </div>
        </div>

        {/* Performance Trend */}
        <div className="card mb-8">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Class Performance Trend</h3>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : performanceData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No submission data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis domain={[0, 100]} stroke="#888" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avgScore"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: "#3b82f6", r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Course-wise Performance */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Course-wise Performance</h3>
          {coursePerformance.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No course performance data yet
            </div>
          ) : (
            <div className="space-y-6">
              {coursePerformance.map((course, index) => (
                <div
                  key={index}
                  className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all"
                  onClick={() => setDrillDownCourse(course.course)}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-lg">{course.course}</h4>
                    <span className="text-xs text-blue-600 flex items-center gap-1 font-medium">
                      <ChevronRight className="w-4 h-4" /> View Students
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-2">
                        Average Score
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                            style={{ width: `${course.avgScore}%` }}
                          ></div>
                        </div>
                        <span className="text-lg font-bold text-blue-600">
                          {course.avgScore}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-2">
                        Pass Rate
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full"
                            style={{ width: `${course.passRate}%` }}
                          ></div>
                        </div>
                        <span className="text-lg font-bold text-green-600">
                          {course.passRate}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Student Drill-Down Modal */}
      {drillDownCourse && (
        <StudentDrillDown
          courseName={drillDownCourse}
          assignments={assignments}
          onClose={() => setDrillDownCourse(null)}
        />
      )}
    </div>
  );
}

// --- Student Drill-Down Modal ---
function StudentDrillDown({ courseName, assignments, onClose }) {
  // Gather all students who submitted to assignments within this course
  const studentMap = {};
  assignments
    .filter((a) => a.course?.name === courseName || a.courseName === courseName)
    .forEach((assignment) => {
      (assignment.submissions || []).forEach((sub) => {
        const sid = sub.student?._id || sub.student || "unknown";
        const name = sub.student
          ? `${sub.student.firstName || ""} ${sub.student.lastName || ""}`.trim()
          : "Unknown Student";
        if (!studentMap[sid]) studentMap[sid] = { name, submissions: [] };
        studentMap[sid].submissions.push({
          title: assignment.title,
          score: sub.score,
          maxScore: assignment.maxScore || 100,
          status: sub.status,
        });
      });
    });

  const studentList = Object.values(studentMap)
    .map((s) => {
      const scored = s.submissions.filter((sub) => sub.score != null);
      const avg =
        scored.length > 0
          ? Math.round(
              scored.reduce(
                (sum, sub) => sum + (sub.score / sub.maxScore) * 100,
                0,
              ) / scored.length,
            )
          : null;
      return { ...s, avg, passed: avg != null && avg >= 60 };
    })
    .sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-xl font-bold">Student Breakdown</h3>
            <p className="text-gray-500 text-sm">{courseName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-6">
          {studentList.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No submission data for this course yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {studentList.map((student, i) => (
                <div key={i} className="p-4 border rounded-xl hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .substring(0, 2)
                          .toUpperCase()}
                      </div>
                      <span className="font-semibold">{student.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {student.avg !== null ? (
                        <>
                          <span
                            className={`text-lg font-bold ${
                              student.avg >= 90
                                ? "text-green-600"
                                : student.avg >= 60
                                  ? "text-blue-600"
                                  : "text-red-600"
                            }`}
                          >
                            {student.avg}%
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              student.passed
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {student.passed ? "Pass" : "Fail"}
                          </span>
                        </>
                      ) : (
                        <span className="text-gray-400 text-sm">No score</span>
                      )}
                    </div>
                  </div>
                  {student.avg !== null && (
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          student.avg >= 90
                            ? "bg-green-500"
                            : student.avg >= 60
                              ? "bg-blue-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${student.avg}%` }}
                      />
                    </div>
                  )}
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {student.submissions.map((sub, j) => (
                      <span
                        key={j}
                        className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded"
                      >
                        {sub.title}:{" "}
                        {sub.score != null
                          ? `${sub.score}/${sub.maxScore}`
                          : "Not graded"}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
