import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Settings,
  MessageSquare,
  Search,
  Filter,
  ChevronDown,
  Eye,
  Mail,
  Phone,
  GraduationCap,
  TrendingUp,
  Award,
  CheckCircle,
  Clock,
  Download,
  X,
} from "lucide-react";
import { userService } from "../../../services";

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

export default function PlacementOfficerStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetail, setStudentDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await userService.getStudents();
      setStudents(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter((s) => {
    const name = `${s.firstName} ${s.lastName}`.toLowerCase();
    const matchSearch =
      name.includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filterStatus === "placed") return s.isPlaced;
    if (filterStatus === "not-placed") return !s.isPlaced;
    return true;
  });

  const stats = {
    total: students.length,
    placed: students.filter((s) => s.isPlaced).length,
    active: students.filter((s) => s.isActive !== false).length,
  };

  const openStudentDetail = async (student) => {
    setSelectedStudent(student);
    setStudentDetail(null);
    setDetailLoading(true);

    try {
      const res = await userService.getStudentProfile(student._id);
      setStudentDetail(res.data.data);
    } catch (err) {
      console.error("Failed to fetch student detail:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Students
          </h1>
          <p className="text-sm text-slate-400">
            Manage and track student placement status
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {[
            {
              label: "Total Students",
              value: stats.total,
              color: "blue",
              icon: Users,
            },
            {
              label: "Placed",
              value: stats.placed,
              color: "green",
              icon: CheckCircle,
            },
            {
              label: "Active",
              value: stats.active,
              color: "purple",
              icon: TrendingUp,
            },
          ].map(({ label, value, color, icon: Icon }) => (
            <div key={label} className="card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">{label}</span>
                <div
                  className={`w-10 h-10 rounded-lg bg-${color}-100 flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 text-${color}-600`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-800 mt-1">
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search students by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Students</option>
              <option value="placed">Placed</option>
              <option value="not-placed">Not Placed</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden p-0">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Student
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Department
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">Email</th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Status
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Joined
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                    <p>Loading students...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No students found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                          {student.firstName?.[0]}
                          {student.lastName?.[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">
                            {student.firstName} {student.lastName}
                          </div>
                          <div className="text-xs text-gray-500">
                            Roll: {student.rollNumber || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {student.department || "—"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {student.email}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          student.isPlaced
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {student.isPlaced ? "Placed" : "Seeking"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openStudentDetail(student)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <a
                        href={`mailto:${student.email}`}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded inline-flex"
                        title="Send Email"
                      >
                        <Mail className="w-5 h-5" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold">Student Details</h3>
              <button
                onClick={() => {
                  setSelectedStudent(null);
                  setStudentDetail(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="text-center py-10 text-gray-500">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                <p>Loading student profile...</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                    {selectedStudent.firstName?.[0]}
                    {selectedStudent.lastName?.[0]}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold">
                      {selectedStudent.firstName} {selectedStudent.lastName}
                    </h4>
                    <p className="text-gray-500">{selectedStudent.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {selectedStudent.placementOpted
                        ? "Placement opted"
                        : "Not opted"}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-gray-800 mb-2">
                      Profile
                    </h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Department</span>
                        <span className="font-medium">
                          {selectedStudent.department || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Student ID</span>
                        <span className="font-medium">
                          {selectedStudent.studentId || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Phone</span>
                        <span className="font-medium">
                          {selectedStudent.phone || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Status</span>
                        <span className="font-medium">
                          {selectedStudent.isPlaced
                            ? "Placed"
                            : "Seeking Placement"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h6 className="text-sm font-semibold text-gray-700 mb-2">
                        Resume
                      </h6>
                      {studentDetail?.profile?.resume?.url ? (
                        <a
                          href={studentDetail.profile.resume.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                        >
                          <Download className="w-4 h-4" />
                          Download Resume
                        </a>
                      ) : (
                        <p className="text-sm text-gray-500">
                          No resume uploaded
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-800 mb-2">
                      Attended Placements
                    </h5>
                    {(studentDetail?.applications || []).length > 0 ? (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {studentDetail.applications.map((app) => (
                          <div
                            key={app._id}
                            className="rounded-lg border border-gray-100 p-3"
                          >
                            <p className="text-sm font-medium text-gray-800">
                              {app.placementDrive?.companyName || "Company"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {app.placementDrive?.jobTitle || "Role"}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Status: {app.status}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No placement applications yet
                      </p>
                    )}

                    <h5 className="font-semibold text-gray-800 mt-5 mb-2">
                      Reviews Given
                    </h5>
                    {(studentDetail?.reviews || []).length > 0 ? (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {studentDetail.reviews.map((review) => (
                          <div
                            key={review._id}
                            className="rounded-lg border border-gray-100 p-3"
                          >
                            <p className="text-sm font-medium text-gray-800">
                              {review.companyName ||
                                review.placementDrive?.companyName}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Rating: {review.ratings?.overall || "-"}/5
                            </p>
                            {review.title && (
                              <p className="text-xs text-gray-500 mt-1">
                                {review.title}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No reviews submitted
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => {
                setSelectedStudent(null);
                setStudentDetail(null);
              }}
              className="btn btn-primary w-full mt-6"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
