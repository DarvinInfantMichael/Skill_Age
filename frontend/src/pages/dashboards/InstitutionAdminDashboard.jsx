import { useState, useEffect, useContext } from "react";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import StatCard from "../../components/dashboard/StatCard";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Building2,
  Briefcase,
  BarChart,
  Settings,
  GraduationCap,
  TrendingUp,
  UserCheck,
  Award,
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
import {
  userService,
  courseService,
  departmentService,
  placementService,
} from "../../services";

export default function InstitutionAdminDashboard() {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentRes, facultyRes, courseRes, deptRes, placeRes] =
        await Promise.all([
          userService.getStudents().catch(() => ({ data: { data: [] } })),
          userService.getFaculty().catch(() => ({ data: { data: [] } })),
          courseService.getAll().catch(() => ({ data: { data: [] } })),
          departmentService.getAll().catch(() => ({ data: { data: [] } })),
          placementService.getAll().catch(() => ({ data: { data: [] } })),
        ]);
      setStudents(studentRes.data.data || []);
      setFaculty(facultyRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setDepartments(deptRes.data.data || []);
      setPlacements(placeRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Build department performance from students
  const deptMap = {};
  students.forEach((s) => {
    if (s.department) {
      if (!deptMap[s.department])
        deptMap[s.department] = { count: 0, total: 0 };
      deptMap[s.department].count++;
    }
  });
  const departmentPerformance = Object.entries(deptMap).map(([dept, data]) => ({
    dept: dept.length > 15 ? dept.substring(0, 15) + "..." : dept,
    students: data.count,
  }));

  const placedStudents = placements.filter(
    (p) => p.status === "selected",
  ).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="institution-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {user?.institution?.name || "Institution"} 🏫
          </h1>
          <p className="text-gray-600">Institution Overview & Management</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Students"
                value={students.length}
                icon={GraduationCap}
                color="blue"
              />
              <StatCard
                title="Faculty Members"
                value={faculty.length}
                icon={UserCheck}
                color="green"
              />
              <StatCard
                title="Departments"
                value={departments.length}
                icon={Building2}
                color="purple"
              />
              <StatCard
                title="Active Courses"
                value={courses.filter((c) => c.status === "active").length}
                icon={BookOpen}
                color="orange"
              />
            </div>

            {/* Charts and Tables */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <div className="card">
                <h3 className="text-xl font-bold mb-6">
                  Students by Department
                </h3>
                {departmentPerformance.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={departmentPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="dept" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip />
                      <Bar
                        dataKey="students"
                        fill="#3b82f6"
                        radius={[8, 8, 0, 0]}
                      />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No department data available
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="text-xl font-bold mb-4">AI Insights</h3>
                <div className="space-y-3">
                  <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded">
                    <h4 className="font-semibold text-blue-900 mb-1">
                      Student Enrollment
                    </h4>
                    <p className="text-sm text-blue-800">
                      {students.length} students across {departments.length}{" "}
                      departments with {courses.length} courses.
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 border-l-4 border-green-600 rounded">
                    <h4 className="font-semibold text-green-900 mb-1">
                      Faculty Ratio
                    </h4>
                    <p className="text-sm text-green-800">
                      {faculty.length > 0
                        ? `1:${Math.round(students.length / faculty.length)}`
                        : "N/A"}{" "}
                      faculty to student ratio.
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 border-l-4 border-purple-600 rounded">
                    <h4 className="font-semibold text-purple-900 mb-1">
                      Placement Status
                    </h4>
                    <p className="text-sm text-purple-800">
                      {placements.length} placement drives, {placedStudents}{" "}
                      students placed.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Students */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Recent Students</h3>
                <button
                  onClick={() =>
                    (window.location.href =
                      "/dashboard/institution-admin/students")
                  }
                  className="btn btn-primary"
                >
                  View All Students
                </button>
              </div>
              {students.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Name
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Student ID
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Department
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Semester
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.slice(0, 5).map((student) => (
                        <tr
                          key={student._id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                {student.firstName[0]}
                                {student.lastName[0]}
                              </div>
                              <span className="font-medium">
                                {student.firstName} {student.lastName}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-sm">
                            {student.studentId || "-"}
                          </td>
                          <td className="py-3 px-4">
                            {student.department || "-"}
                          </td>
                          <td className="py-3 px-4">
                            {student.semester || "-"}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                student.status === "active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {student.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No students enrolled yet
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
