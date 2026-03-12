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
  GraduationCap,
  ChevronRight,
  Hash,
  Mail,
} from "lucide-react";
import { departmentService, userService } from "../../../services";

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

export default function InstitutionAdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [form, setForm] = useState({ name: "", code: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [deptRes, userRes] = await Promise.all([
        departmentService.getAll(),
        userService
          .getAll({ role: "student" })
          .catch(() => ({ data: { data: [] } })),
      ]);
      setDepartments(deptRes.data.data || []);
      setAllUsers(userRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStudentCount = (deptName) =>
    allUsers.filter((u) => u.department === deptName && u.role === "student")
      .length;

  const filtered = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.code?.toLowerCase().includes(search.toLowerCase()),
  );

  const openAdd = () => {
    setEditingDept(null);
    setForm({ name: "", code: "", description: "" });
    setError("");
    setShowModal(true);
  };

  const openEdit = (dept) => {
    setEditingDept(dept);
    setForm({
      name: dept.name,
      code: dept.code || "",
      description: dept.description || "",
    });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingDept) {
        await departmentService.update(editingDept._id, form);
      } else {
        await departmentService.create(form);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save department");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this department?")) return;
    try {
      await departmentService.delete(id);
      fetchData();
    } catch {
      alert("Failed to delete department");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="institution-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Departments
            </h1>
            <p className="text-sm text-slate-400">
              Manage institution departments and their details
            </p>
          </div>
          <button
            onClick={openAdd}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Department
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Departments</span>
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {departments.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Students</span>
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {allUsers.filter((u) => u.role === "student").length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">With Faculty Heads</span>
              <UserCheck className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {departments.filter((d) => d.head).length}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search departments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Department Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading departments...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No Departments Yet</h3>
            <p className="text-gray-500 mb-6">
              Start by adding your first department
            </p>
            <button onClick={openAdd} className="btn btn-primary">
              Add Department
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((dept) => (
              <div
                key={dept._id}
                className="card hover:shadow-xl transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                      {dept.code || dept.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{dept.name}</h3>
                      {dept.code && (
                        <p className="text-xs text-gray-500">
                          Code: {dept.code}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => openEdit(dept)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(dept._id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {dept.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {dept.description}
                  </p>
                )}

                <div className="pt-3 border-t space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Students Enrolled</span>
                    <span className="font-semibold text-blue-600">
                      {getStudentCount(dept.name)}
                    </span>
                  </div>
                  {dept.head && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Head</span>
                      <span className="font-semibold">
                        {dept.head.firstName} {dept.head.lastName}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">
                {editingDept ? "Edit Department" : "Add Department"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Department Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Computer Science"
                  required
                />
              </div>
              <div>
                <label className="form-label">Department Code</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. CS"
                />
              </div>
              <div>
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  className="form-input resize-none"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Brief description of the department..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary flex-1"
                >
                  {saving
                    ? "Saving..."
                    : editingDept
                      ? "Update"
                      : "Add Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
