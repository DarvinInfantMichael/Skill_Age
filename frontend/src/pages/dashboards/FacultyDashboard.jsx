import { useState, useEffect, useContext } from "react";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import StatCard from "../../components/dashboard/StatCard";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
} from "lucide-react";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AuthContext } from "../../context/AuthContext";
import { courseService, assignmentService } from "../../services";

export default function FacultyDashboard() {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [courseRes, assignRes] = await Promise.all([
        courseService.getAll().catch(() => ({ data: { data: [] } })),
        assignmentService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setCourses(courseRes.data.data || []);
      setAssignments(assignRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalStudents = courses.reduce(
    (total, c) => total + (c.students?.length || 0),
    0,
  );
  const activeCourses = courses.filter((c) => c.status === "active").length;
  const pendingReviews = assignments.reduce((total, a) => {
    return (
      total +
      (a.submissions?.filter((s) => s.status === "submitted").length || 0)
    );
  }, 0);

  const coursePerformance = courses
    .filter((c) => c.status === "active")
    .map((c) => ({
      course: c.name.length > 12 ? c.name.substring(0, 12) + "..." : c.name,
      students: c.students?.length || 0,
    }));

  // Build recent submissions from assignments
  const recentSubmissions = [];
  assignments.forEach((a) => {
    (a.submissions || []).forEach((sub) => {
      recentSubmissions.push({
        student: sub.student
          ? `${sub.student.firstName || ""} ${sub.student.lastName || ""}`.trim()
          : "Unknown",
        assignment: a.title,
        score: sub.score,
        status: sub.status === "graded" ? "Graded" : "Pending",
      });
    });
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Welcome back, {user?.firstName || "Professor"}
          </h1>
          <p className="text-sm text-slate-400">
            {user?.department || "Department"}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Active Courses"
                value={activeCourses}
                icon={BookOpen}
                color="green"
              />
              <StatCard
                title="Total Students"
                value={totalStudents}
                icon={Users}
                color="blue"
              />
              <StatCard
                title="Pending Reviews"
                value={pendingReviews}
                icon={Clock}
                color="orange"
              />
              <StatCard
                title="Total Assignments"
                value={assignments.length}
                icon={FileText}
                color="purple"
              />
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Students per Course
                </h3>
                {coursePerformance.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={coursePerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="course" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip />
                      <Bar
                        dataKey="students"
                        fill="#10b981"
                        radius={[8, 8, 0, 0]}
                      />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No courses yet
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  AI Performance Insights
                </h3>
                <div className="space-y-3">
                  <div className="p-4 bg-green-50 border-l-4 border-green-600 rounded">
                    <h4 className="font-semibold text-green-900 mb-1">
                      Active Courses: {activeCourses}
                    </h4>
                    <p className="text-sm text-green-800">
                      You have {activeCourses} active courses with{" "}
                      {totalStudents} students enrolled.
                    </p>
                  </div>
                  <div className="p-4 bg-yellow-50 border-l-4 border-yellow-600 rounded">
                    <h4 className="font-semibold text-yellow-900 mb-1">
                      Pending Reviews: {pendingReviews}
                    </h4>
                    <p className="text-sm text-yellow-800">
                      You have {pendingReviews} assignment submissions waiting
                      for review.
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded">
                    <h4 className="font-semibold text-blue-900 mb-1">
                      Student Engagement
                    </h4>
                    <p className="text-sm text-blue-800">
                      Students are actively submitting assignments. Keep it up!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Submissions */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-semibold text-slate-800">
                  Recent Submissions
                </h3>
                <button
                  onClick={() =>
                    (window.location.href = "/dashboard/faculty/assignments")
                  }
                  className="btn btn-primary"
                >
                  View All
                </button>
              </div>
              {recentSubmissions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Student
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Assignment
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Score
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSubmissions.slice(0, 6).map((sub, index) => (
                        <tr
                          key={index}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 font-medium">
                            {sub.student}
                          </td>
                          <td className="py-3 px-4">{sub.assignment}</td>
                          <td className="py-3 px-4 font-semibold">
                            {sub.score || "-"}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                sub.status === "Graded"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {sub.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No submissions yet
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
