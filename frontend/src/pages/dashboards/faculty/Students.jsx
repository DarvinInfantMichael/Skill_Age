import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  Search,
  Download,
  Mail,
  Phone,
  Award,
  TrendingUp,
} from "lucide-react";
import { userService, courseService } from "../../../services";

export default function FacultyStudents() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [filterPerformance, setFilterPerformance] = useState("all");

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
      const [studentsRes, coursesRes] = await Promise.all([
        userService.getStudents().catch(() => ({ data: { data: [] } })),
        courseService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setStudents(studentsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getPerformance = (cgpa) => {
    if (!cgpa) return "N/A";
    if (cgpa >= 9.0) return "Excellent";
    if (cgpa >= 8.0) return "Good";
    return "Average";
  };

  const totalStudents = students.length;
  const avgCgpa =
    totalStudents > 0
      ? (
          students.reduce((sum, s) => sum + (s.cgpa || 0), 0) / totalStudents
        ).toFixed(1)
      : "0.0";
  const avgAttendance =
    totalStudents > 0
      ? Math.round(
          students.reduce((sum, s) => sum + (s.attendance || 85), 0) /
            totalStudents,
        )
      : 0;
  const topPerformers = students.filter((s) => (s.cgpa || 0) >= 9.0).length;

  const adaptedStudents = students.map((s) => ({
    name: `${s.firstName || ""} ${s.lastName || ""}`.trim() || "Unknown",
    roll: s.studentId || s._id?.slice(-6) || "-",
    course: s.course || s.department || "-",
    cgpa: s.cgpa || "-",
    attendance: s.attendance || 85,
    performance: getPerformance(s.cgpa),
    email: s.email || "",
  }));

  const filteredStudents = adaptedStudents.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.roll.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = filterCourse === "all" || s.course === filterCourse;
    const matchesPerf =
      filterPerformance === "all" || s.performance === filterPerformance;
    return matchesSearch && matchesCourse && matchesPerf;
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Students 👨‍🎓
            </h1>
            <p className="text-sm text-slate-400">View and manage student information</p>
          </div>
          <button className="btn btn-primary">
            <Download className="w-5 h-5" />
            Export Data
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Students</span>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {totalStudents}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Avg. CGPA</span>
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">{avgCgpa}</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Avg. Attendance</span>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">
              {avgAttendance}%
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Top Performers</span>
              <Award className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">
              {topPerformers}
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="card mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or roll number..."
                className="form-input pl-11 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="form-input w-48"
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              className="form-input w-48"
              value={filterPerformance}
              onChange={(e) => setFilterPerformance(e.target.value)}
            >
              <option value="all">All Performance</option>
              <option>Excellent</option>
              <option>Good</option>
              <option>Average</option>
            </select>
          </div>
        </div>

        {/* Students Table */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Student List</h3>
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              Loading students...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No students found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Student Name
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Roll Number
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Course
                    </th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">
                      CGPA
                    </th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">
                      Attendance
                    </th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">
                      Performance
                    </th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>
                          <span className="font-medium">{student.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-sm">
                        {student.roll}
                      </td>
                      <td className="py-4 px-4">{student.course}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                          {student.cgpa}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            student.attendance >= 90
                              ? "bg-green-100 text-green-700"
                              : student.attendance >= 75
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {student.attendance}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            student.performance === "Excellent"
                              ? "bg-green-100 text-green-700"
                              : student.performance === "Good"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {student.performance}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Email"
                            onClick={() =>
                              (window.location.href = `mailto:${student.email}`)
                            }
                          >
                            <Mail className="w-4 h-4 text-blue-600" />
                          </button>
                          <button
                            className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                            title="Call"
                          >
                            <Phone className="w-4 h-4 text-green-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
