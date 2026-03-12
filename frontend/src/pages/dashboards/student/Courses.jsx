import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  BookOpen,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  GraduationCap,
  FileText,
  ChevronRight,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { courseService, assignmentService } from "../../../services";

function statusBadge(status) {
  if (status === "active")
    return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  if (status === "completed")
    return "bg-blue-100 text-blue-700 border border-blue-200";
  return "bg-gray-100 text-gray-600 border border-gray-200";
}

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [courseRes, assignRes] = await Promise.all([
          courseService.getAll().catch(() => ({ data: { data: [] } })),
          assignmentService.getAll().catch(() => ({ data: { data: [] } })),
        ]);
        setCourses(courseRes.data.data || []);
        setAssignments(assignRes.data.data || []);
      } catch {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const assignmentsByCourse = assignments.reduce((acc, a) => {
    const key = a.course?._id || a.course || "unknown";
    if (!acc[key]) acc[key] = { total: 0, pending: 0, graded: 0 };
    acc[key].total++;
    if (a.status === "active") acc[key].pending++;
    if (a.submissions?.some((s) => s.grade != null)) acc[key].graded++;
    return acc;
  }, {});

  const filtered = courses.filter((c) => {
    const matchSearch =
      !search ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.code?.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor?.toLowerCase().includes(search.toLowerCase());
    if (filter === "active") return matchSearch && c.status === "active";
    if (filter === "completed") return matchSearch && c.status === "completed";
    return matchSearch;
  });

  const activeCourses = courses.filter((c) => c.status === "active").length;
  const totalAssignments = assignments.length;
  const pendingAssignments = assignments.filter(
    (a) => a.status === "active",
  ).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 mb-0.5 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-600" />
            My Courses
          </h1>
          <p className="text-sm text-slate-400">
            View all your enrolled courses and related assignments
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 mb-1">Active Courses</p>
            <p className="text-2xl font-bold text-indigo-600">
              {activeCourses}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 mb-1">Total Assignments</p>
            <p className="text-2xl font-bold text-slate-800">
              {totalAssignments}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 mb-1">Pending Assignments</p>
            <p className="text-2xl font-bold text-amber-600">
              {pendingAssignments}
            </p>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
            />
          </div>
          <div className="flex gap-2">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
                  filter === f
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Course List */}
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading courses…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <BookOpen className="w-12 h-12 mx-auto text-gray-200 mb-3" />
            <p className="text-slate-500 text-sm">
              {search
                ? "No courses match your search."
                : "No courses enrolled yet."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((course) => {
              const stats = assignmentsByCourse[course._id] || {
                total: 0,
                pending: 0,
                graded: 0,
              };
              return (
                <div
                  key={course._id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3"
                >
                  {/* Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 text-sm leading-snug truncate">
                        {course.name || "Untitled Course"}
                      </h3>
                      {course.code && (
                        <p className="text-xs text-slate-400 mt-0.5">
                          {course.code}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusBadge(course.status)}`}
                    >
                      {course.status || "active"}
                    </span>
                  </div>

                  {/* Instructor */}
                  {course.instructor && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Users className="w-3.5 h-3.5" />
                      {typeof course.instructor === "string"
                        ? course.instructor
                        : `${course.instructor.firstName || ""} ${course.instructor.lastName || ""}`.trim() ||
                          "Faculty"}
                    </div>
                  )}

                  {/* Description */}
                  {course.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  )}

                  {/* Credits / Duration */}
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    {course.credits && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5" />
                        {course.credits} Credits
                      </span>
                    )}
                    {course.duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {course.duration}
                      </span>
                    )}
                  </div>

                  {/* Assignments */}
                  <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-slate-600">
                        <FileText className="w-3.5 h-3.5" />
                        {stats.total} assignments
                      </span>
                      {stats.pending > 0 && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {stats.pending} pending
                        </span>
                      )}
                      {stats.pending === 0 && stats.total > 0 && (
                        <span className="flex items-center gap-1 text-emerald-600">
                          <CheckCircle className="w-3.5 h-3.5" />
                          All done
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
