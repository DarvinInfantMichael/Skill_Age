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
  Mail,
  Phone,
  GraduationCap,
  Plus,
  X,
  Edit,
  Trash2,
  Award,
  ChevronRight,
} from "lucide-react";
import { userService, courseService } from "../../../services";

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

export default function InstitutionAdminFaculty() {
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    department: "",
    phone: "",
    password: "Faculty@123",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [facRes, courseRes] = await Promise.all([
        userService.getFaculty(),
        courseService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setFaculty(facRes.data.data || []);
      setCourses(courseRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCourseCount = (facultyId) =>
    courses.filter(
      (c) => c.faculty?._id === facultyId || c.faculty === facultyId,
    ).length;

  const filtered = faculty.filter((f) => {
    const name = `${f.firstName} ${f.lastName}`.toLowerCase();
    return (
      name.includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await userService.create({ ...form, role: "faculty" });
      setShowAddModal(false);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        department: "",
        phone: "",
        password: "Faculty@123",
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add faculty");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="institution-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Faculty Management
            </h1>
            <p className="text-sm text-slate-400">
              Manage faculty members and their course assignments
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Faculty
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Faculty</span>
              <UserCheck className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {faculty.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Active Courses</span>
              <BookOpen className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {courses.filter((c) => c.status === "active").length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Departments Covered</span>
              <Building2 className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {new Set(faculty.map((f) => f.department).filter(Boolean)).size}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search faculty by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden p-0">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Faculty
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Department
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">Email</th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Courses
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
                    <p>Loading faculty...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    <UserCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No faculty members found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                          {member.firstName?.[0]}
                          {member.lastName?.[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">
                            {member.firstName} {member.lastName}
                          </div>
                          <div className="text-xs text-gray-500">Faculty</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {member.department || "—"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {member.email}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                        {getCourseCount(member._id)} courses
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(member.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedFaculty(member)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        title="View"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <a
                        href={`mailto:${member.email}`}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded inline-flex"
                        title="Email"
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

      {/* Detail Modal */}
      {selectedFaculty && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold">Faculty Details</h3>
              <button
                onClick={() => setSelectedFaculty(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-white text-xl font-bold">
                {selectedFaculty.firstName?.[0]}
                {selectedFaculty.lastName?.[0]}
              </div>
              <div>
                <h4 className="text-lg font-bold">
                  {selectedFaculty.firstName} {selectedFaculty.lastName}
                </h4>
                <p className="text-gray-500">{selectedFaculty.email}</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              {[
                {
                  label: "Department",
                  value: selectedFaculty.department || "N/A",
                },
                { label: "Phone", value: selectedFaculty.phone || "N/A" },
                {
                  label: "Courses",
                  value: `${getCourseCount(selectedFaculty._id)} course(s)`,
                },
                {
                  label: "Joined",
                  value: new Date(
                    selectedFaculty.createdAt,
                  ).toLocaleDateString(),
                },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">{label}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setSelectedFaculty(null)}
              className="btn btn-primary w-full mt-6"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Add Faculty Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Add Faculty Member</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">First Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Last Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div>
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className="form-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.department}
                  onChange={(e) =>
                    setForm({ ...form, department: e.target.value })
                  }
                  placeholder="e.g. Computer Science"
                />
              </div>
              <div>
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Default Password</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Faculty will be prompted to change this on first login
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary flex-1"
                >
                  {saving ? "Adding..." : "Add Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
