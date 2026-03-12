import { useState, useEffect } from "react";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import StatCard from "../../components/dashboard/StatCard";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Settings,
  MessageSquare,
  TrendingUp,
  UserCheck,
  Calendar,
} from "lucide-react";
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { placementDriveService, userService } from "../../services";
import { useNavigate } from "react-router-dom";

export default function PlacementOfficerDashboard() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard/placement-officer",
    },
    {
      icon: Users,
      label: "Students",
      path: "/dashboard/placement-officer/students",
    },
    {
      icon: Briefcase,
      label: "Placement Drives",
      path: "/dashboard/placement-officer/drives",
    },
    {
      icon: Building2,
      label: "Companies",
      path: "/dashboard/placement-officer/companies",
    },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/placement-officer/assistant",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [drivesRes, studentsRes] = await Promise.all([
        placementDriveService
          .getInstitutionDrives()
          .catch(() => ({ data: { data: [] } })),
        userService.getStudents().catch(() => ({ data: { data: [] } })),
      ]);
      setDrives(drivesRes.data.data || []);
      setStudents(studentsRes.data.data || []);
    } catch (err) {
      console.error("Error fetching placement data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Compute stats from real data
  const activeDrives = drives.filter((d) => d.status === "Active").length;
  const totalApplications = drives.reduce(
    (sum, d) => sum + (d.stats?.totalApplications || 0),
    0,
  );
  const totalSelected = drives.reduce(
    (sum, d) => sum + (d.stats?.selected || 0),
    0,
  );
  const placementRate =
    students.length > 0
      ? Math.round((totalSelected / students.length) * 100)
      : 0;

  // Monthly application trend from real drive data
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const trendMap = {};
  drives.forEach((drive) => {
    const d = new Date(drive.driveDate || drive.createdAt);
    const key = monthNames[d.getMonth()];
    trendMap[key] =
      (trendMap[key] || 0) + (drive.stats?.totalApplications || 0);
  });
  const placementTrend = Object.entries(trendMap).map(
    ([month, applications]) => ({ month, applications }),
  );

  // Department-wise breakdown from students
  const deptMap = {};
  students.forEach((s) => {
    if (s.department) {
      const dept =
        s.department.length > 12
          ? s.department.substring(0, 12) + "..."
          : s.department;
      deptMap[dept] = (deptMap[dept] || 0) + 1;
    }
  });
  const departmentData = Object.entries(deptMap).map(([dept, count]) => ({
    dept,
    students: count,
  }));

  // Active drives for table
  const activeDriveList = drives
    .filter((d) => d.status === "Active" || d.status === "Upcoming")
    .sort(
      (a, b) =>
        new Date(a.applicationDeadline) - new Date(b.applicationDeadline),
    )
    .slice(0, 8);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Placement Management
          </h1>
          <p className="text-sm text-slate-400">
            Track and manage student placements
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
                title="Total Students"
                value={students.length}
                icon={UserCheck}
                color="green"
              />
              <StatCard
                title="Placement Rate"
                value={`${placementRate}%`}
                icon={TrendingUp}
                color="blue"
              />
              <StatCard
                title="Active Drives"
                value={activeDrives}
                icon={Building2}
                color="purple"
              />
              <StatCard
                title="Total Applications"
                value={totalApplications}
                icon={Calendar}
                color="orange"
              />
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Applications per Drive (by Month)
                </h3>
                {placementTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={placementTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="applications"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ fill: "#10b981", r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No drive data yet
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Students by Department
                </h3>
                {departmentData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={departmentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="dept" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip />
                      <Bar
                        dataKey="students"
                        fill="#6366f1"
                        radius={[8, 8, 0, 0]}
                      />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No department data yet
                  </div>
                )}
              </div>
            </div>

            {/* Active Drives Table */}
            <div className="card mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-semibold text-slate-800">
                  Active Placement Drives
                </h3>
                <button
                  onClick={() =>
                    navigate("/dashboard/placement-officer/drives")
                  }
                  className="btn btn-primary"
                >
                  Manage All Drives
                </button>
              </div>
              {activeDriveList.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Company
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Role
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Deadline
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Applications
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeDriveList.map((drive) => (
                        <tr
                          key={drive._id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 font-medium">
                            {drive.companyName}
                          </td>
                          <td className="py-3 px-4">{drive.jobTitle}</td>
                          <td className="py-3 px-4 text-sm">
                            {drive.applicationDeadline
                              ? new Date(
                                  drive.applicationDeadline,
                                ).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "-"}
                          </td>
                          <td className="py-3 px-4">
                            {drive.stats?.totalApplications || 0}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                drive.status === "Active"
                                  ? "bg-green-100 text-green-700"
                                  : drive.status === "Upcoming"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {drive.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No active drives.{" "}
                  <button
                    onClick={() =>
                      navigate("/dashboard/placement-officer/drives")
                    }
                    className="text-blue-600 hover:underline"
                  >
                    Create a drive →
                  </button>
                </div>
              )}
            </div>

            {/* Students Overview */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-semibold text-slate-800">
                  Enrolled Students ({students.length})
                </h3>
                <button
                  onClick={() =>
                    navigate("/dashboard/placement-officer/students")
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
                              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                {(student.firstName?.[0] || "") +
                                  (student.lastName?.[0] || "")}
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
                              {student.status || "active"}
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
