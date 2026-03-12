import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  BookOpen,
  BarChart,
  Briefcase,
  Settings,
  Search,
  Plus,
  X,
  Edit,
  Trash2,
  User,
  GraduationCap,
  TrendingUp,
  Star,
  PieChart,
  Award,
} from "lucide-react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  userService,
  courseService,
  assignmentService,
} from "../../../services";

const menuItems = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    path: "/dashboard/institution-admin",
  },
  {
    icon: Users,
    label: "Students",
    path: "/dashboard/institution-admin/students",
  },
  {
    icon: UserCheck,
    label: "Faculty",
    path: "/dashboard/institution-admin/faculty",
  },
  {
    icon: Briefcase,
    label: "Placement Officers",
    path: "/dashboard/institution-admin/placement-officers",
  },
  {
    icon: Building2,
    label: "Departments",
    path: "/dashboard/institution-admin/departments",
  },
  {
    icon: BookOpen,
    label: "Courses",
    path: "/dashboard/institution-admin/courses",
  },
  {
    icon: BarChart,
    label: "Analytics",
    path: "/dashboard/institution-admin/analytics",
  },
  {
    icon: Settings,
    label: "Settings",
    path: "/dashboard/institution-admin/settings",
  },
];

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
];

export default function InstitutionAdminAnalytics() {
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [stuRes, facRes, courseRes, assignRes] = await Promise.all([
        userService.getStudents().catch(() => ({ data: { data: [] } })),
        userService.getFaculty().catch(() => ({ data: { data: [] } })),
        courseService.getAll().catch(() => ({ data: { data: [] } })),
        assignmentService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setStudents(stuRes.data.data || []);
      setFaculty(facRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setAssignments(assignRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Department distribution
  const deptDist = {};
  students.forEach((s) => {
    const d = s.department || "Unknown";
    deptDist[d] = (deptDist[d] || 0) + 1;
  });
  const deptData = Object.entries(deptDist).map(([name, value]) => ({
    name,
    value,
  }));

  // Course enrollment per course
  const courseEnrollment = courses.slice(0, 8).map((c) => ({
    name:
      c.name?.length > 15
        ? c.name.substring(0, 15) + "..."
        : c.name || "Unknown",
    students: c.students?.length || 0,
  }));

  // Assignment submission stats
  const allSubmissions = assignments.flatMap((a) => a.submissions || []);
  const gradedCount = allSubmissions.filter(
    (s) => s.status === "graded",
  ).length;
  const pendingCount = allSubmissions.filter(
    (s) => s.status === "submitted",
  ).length;
  const submissionData = [
    { name: "Graded", value: gradedCount },
    { name: "Pending Review", value: pendingCount },
    {
      name: "Not Submitted",
      value: Math.max(
        0,
        assignments.length * students.length - allSubmissions.length,
      ),
    },
  ].filter((d) => d.value > 0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="institution-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Institution Analytics 📊</h1>
          <p className="text-gray-600">
            Comprehensive overview of institution performance
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                {
                  label: "Total Students",
                  value: students.length,
                  icon: GraduationCap,
                  color: "blue",
                },
                {
                  label: "Total Faculty",
                  value: faculty.length,
                  icon: UserCheck,
                  color: "green",
                },
                {
                  label: "Active Courses",
                  value: courses.filter((c) => c.status === "active").length,
                  icon: BookOpen,
                  color: "purple",
                },
                {
                  label: "Assignments Given",
                  value: assignments.length,
                  icon: Award,
                  color: "orange",
                },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-600 text-sm">{label}</span>
                    <div
                      className={`w-10 h-10 rounded-lg bg-${color}-100 flex items-center justify-center`}
                    >
                      {Icon && <Icon className={`w-5 h-5 text-${color}-600`} />}
                    </div>
                  </div>
                  <div className={`text-3xl font-bold text-${color}-600`}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-2 gap-6 mb-6">
              {/* Department Distribution */}
              <div className="card">
                <h3 className="text-xl font-bold mb-6">
                  Students by Department
                </h3>
                {deptData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <RechartsPieChart>
                      <Pie
                        data={deptData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {deptData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-16 text-gray-500">
                    No student data available
                  </div>
                )}
              </div>

              {/* Assignment Submissions */}
              <div className="card">
                <h3 className="text-xl font-bold mb-6">
                  Assignment Submission Status
                </h3>
                {submissionData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <RechartsPieChart>
                      <Pie
                        data={submissionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {submissionData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-16 text-gray-500">
                    No assignment data yet
                  </div>
                )}
              </div>
            </div>

            {/* Course Enrollment Chart */}
            <div className="card">
              <h3 className="text-xl font-bold mb-6">Course Enrollment</h3>
              {courseEnrollment.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart data={courseEnrollment}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      stroke="#888"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#888" />
                    <Tooltip />
                    <Bar
                      dataKey="students"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                      name="Enrolled Students"
                    />
                  </RechartsBarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No courses yet</p>
                </div>
              )}
            </div>

            {/* Quick Stats Table */}
            <div className="card mt-6">
              <h3 className="text-xl font-bold mb-4">Top Department Summary</h3>
              {deptData.length > 0 ? (
                <div className="space-y-3">
                  {deptData.slice(0, 5).map((dept, i) => (
                    <div key={dept.name} className="flex items-center gap-4">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="flex-1 font-medium">{dept.name}</span>
                      <div className="flex items-center gap-3 w-48">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                            style={{
                              width: `${(dept.value / students.length) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm font-semibold w-12 text-right">
                          {dept.value} students
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No data available</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
