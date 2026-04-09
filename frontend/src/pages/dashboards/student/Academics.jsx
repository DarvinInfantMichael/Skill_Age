import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  TrendingUp,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  FileText,
  Map,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  academicService,
  assignmentService,
  courseService,
} from "../../../services";

export default function Academics() {
  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [acadRes, courseRes, assignRes] = await Promise.all([
        academicService.getAll().catch(() => ({ data: { data: [] } })),
        courseService.getAll().catch(() => ({ data: { data: [] } })),
        assignmentService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setRecords(acadRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setAssignments(assignRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Chart data
  const sgpaData = records.map((r) => ({
    semester: `Sem ${r.semester}`,
    sgpa: r.sgpa,
    cgpa: r.cgpa,
  }));

  const latestRecord = records.length > 0 ? records[records.length - 1] : null;
  const overallCGPA = latestRecord?.cgpa || "-";
  const latestSGPA = latestRecord?.sgpa || "-";
  const avgAttendance =
    records.length > 0
      ? Math.round(
          records.reduce((s, r) => s + (r.attendance || 0), 0) / records.length,
        )
      : 0;
  const activeCourses = courses.filter((c) => c.status === "active").length;
  const classAssignments = assignments
    .slice()
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  // Grade distribution from latest semester
  const gradeColors = {
    "A+": "#22c55e",
    A: "#3b82f6",
    "B+": "#f59e0b",
    B: "#f97316",
    C: "#ef4444",
  };
  const gradeCount = {};
  if (latestRecord?.subjects) {
    latestRecord.subjects.forEach((s) => {
      gradeCount[s.grade] = (gradeCount[s.grade] || 0) + 1;
    });
  }
  const gradeDistribution = Object.entries(gradeCount).map(([name, value]) => ({
    name,
    value,
    color: gradeColors[name] || "#94a3b8",
  }));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Academic Performance
          </h1>
          <p className="text-sm text-slate-400">
            Track your academic progress and grades
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent"></div>
            <p className="mt-3 text-sm text-slate-400">Loading academics…</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400">Overall CGPA</span>
                </div>
                <div className="text-2xl font-bold text-slate-800">
                  {overallCGPA}
                </div>
                <p className="text-xs text-slate-400 mt-1">Out of 10.0</p>
              </div>
              <div className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400">Latest SGPA</span>
                </div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestSGPA}
                </div>
                <p className="text-xs text-slate-400 mt-1">Current Semester</p>
              </div>
              <div className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400">Avg Attendance</span>
                </div>
                <div className="text-2xl font-bold text-slate-800">
                  {avgAttendance}%
                </div>
                <p className="text-xs text-slate-400 mt-1">All semesters</p>
              </div>
              <div className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400">Active Courses</span>
                </div>
                <div className="text-2xl font-bold text-slate-800">
                  {activeCourses}
                </div>
                <p className="text-xs text-slate-400 mt-1">This semester</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  GPA Trend Across Semesters
                </h3>
                {sgpaData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={sgpaData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="semester" stroke="#888" />
                      <YAxis domain={[0, 10]} stroke="#888" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="sgpa"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ fill: "#10b981", r: 5 }}
                        name="SGPA"
                      />
                      <Line
                        type="monotone"
                        dataKey="cgpa"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{ fill: "#3b82f6", r: 5 }}
                        name="CGPA"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No academic records yet
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Grade Distribution
                </h3>
                {gradeDistribution.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={gradeDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {gradeDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-3 mt-4">
                      {gradeDistribution.map((g, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-1 text-sm"
                        >
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: g.color }}
                          ></div>
                          <span>
                            {g.name}: {g.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No grades yet
                  </div>
                )}
              </div>
            </div>

            <div className="card mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-800">
                  Class Assignments
                </h3>
                <span className="text-xs text-slate-500">
                  {classAssignments.length} total
                </span>
              </div>

              {classAssignments.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-400">
                  No assignments published for your enrolled classes yet
                </div>
              ) : (
                <div className="space-y-3">
                  {classAssignments.map((assignment) => {
                    const due = new Date(assignment.dueDate);
                    const isOverdue =
                      assignment.status !== "completed" && due < new Date();

                    return (
                      <div
                        key={assignment._id}
                        className="rounded-xl border border-gray-200 bg-white p-4"
                      >
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div>
                            <h4 className="text-sm font-semibold text-slate-800">
                              {assignment.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {assignment.course?.code
                                ? `${assignment.course.code} - ${assignment.course?.name || "Course"}`
                                : assignment.course?.name || "Course"}
                            </p>
                          </div>
                          <span
                            className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              assignment.status === "completed"
                                ? "bg-emerald-100 text-emerald-700"
                                : isOverdue
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {assignment.status === "completed"
                              ? "Completed"
                              : isOverdue
                                ? "Overdue"
                                : "Active"}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-600">
                          {assignment.description || "No description provided"}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            Due: {due.toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            Marks: {assignment.totalMarks || 100}
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Submissions: {assignment.submissions?.length || 0}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Semester Records */}
            <div className="card">
              <h3 className="text-sm font-semibold text-slate-800 mb-4">
                Semester Records
              </h3>
              <div className="space-y-4">
                {records
                  .slice()
                  .reverse()
                  .map((record) => (
                    <div
                      key={record._id}
                      className="p-5 rounded-xl border border-gray-200 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-semibold text-slate-800">
                              Semester {record.semester}
                            </h4>
                            {record.status === "current" && (
                              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-semibold">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {record.year}
                          </p>
                        </div>
                        <div className="flex gap-6 text-center">
                          <div>
                            <div className="text-xl font-bold text-slate-800">
                              {record.sgpa}
                            </div>
                            <div className="text-xs text-slate-400">SGPA</div>
                          </div>
                          <div>
                            <div className="text-xl font-bold text-slate-800">
                              {record.cgpa}
                            </div>
                            <div className="text-xs text-slate-400">CGPA</div>
                          </div>
                          <div>
                            <div
                              className={`text-xl font-bold ${(record.attendance || 0) >= 75 ? "text-emerald-600" : "text-red-500"}`}
                            >
                              {record.attendance}%
                            </div>
                            <div className="text-xs text-slate-400">
                              Attendance
                            </div>
                          </div>
                        </div>
                      </div>
                      {record.subjects && record.subjects.length > 0 && (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="text-left py-2 px-3 font-semibold text-gray-600">
                                  Code
                                </th>
                                <th className="text-left py-2 px-3 font-semibold text-gray-600">
                                  Subject
                                </th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-600">
                                  Credits
                                </th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-600">
                                  Score
                                </th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-600">
                                  Grade
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {record.subjects.map((sub, idx) => (
                                <tr
                                  key={idx}
                                  className="border-b border-gray-100"
                                >
                                  <td className="py-2 px-3 font-mono">
                                    {sub.code}
                                  </td>
                                  <td className="py-2 px-3">{sub.name}</td>
                                  <td className="py-2 px-3 text-center">
                                    {sub.credits}
                                  </td>
                                  <td className="py-2 px-3 text-center font-semibold">
                                    {sub.score}
                                  </td>
                                  <td className="py-2 px-3 text-center">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                        sub.grade === "A+"
                                          ? "bg-green-100 text-green-700"
                                          : sub.grade === "A"
                                            ? "bg-blue-100 text-blue-700"
                                            : sub.grade === "B+"
                                              ? "bg-yellow-100 text-yellow-700"
                                              : "bg-gray-100 text-gray-700"
                                      }`}
                                    >
                                      {sub.grade}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}

                {records.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-sm text-slate-400">
                      No academic records available yet
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
