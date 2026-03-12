import { useEffect, useMemo, useState } from "react";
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
  Calendar,
  AlertCircle,
} from "lucide-react";
import { courseService, userService } from "../../../services";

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

const initialForm = {
  code: "",
  name: "",
  description: "",
  department: "",
  faculty: "",
  semester: "",
  credits: 3,
  status: "active",
};

export default function InstitutionAdminCourses() {
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [courseRes, facultyRes] = await Promise.all([
        courseService.getAll().catch(() => ({ data: { data: [] } })),
        userService.getFaculty().catch(() => ({ data: { data: [] } })),
      ]);
      setCourses(courseRes.data.data || []);
      setFaculty(facultyRes.data.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const facultyName = course.faculty
        ? `${course.faculty.firstName} ${course.faculty.lastName}`
        : "";
      const matchesSearch =
        course.name.toLowerCase().includes(search.toLowerCase()) ||
        course.code.toLowerCase().includes(search.toLowerCase()) ||
        (course.department || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        facultyName.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || course.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [courses, search, statusFilter]);

  const resetModal = () => {
    setEditingCourse(null);
    setForm(initialForm);
    setShowModal(false);
  };

  const openCreate = () => {
    setEditingCourse(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEdit = (course) => {
    setEditingCourse(course);
    setForm({
      code: course.code || "",
      name: course.name || "",
      description: course.description || "",
      department: course.department || "",
      faculty: course.faculty?._id || course.faculty || "",
      semester: course.semester || "",
      credits: course.credits || 3,
      status: course.status || "active",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingCourse) {
        await courseService.update(editingCourse._id, form);
        setSuccess("Course updated successfully");
      } else {
        await courseService.create(form);
        setSuccess("Course created successfully");
      }
      resetModal();
      fetchData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm("Delete this course?")) return;
    setError("");

    try {
      await courseService.delete(courseId);
      setSuccess("Course deleted successfully");
      fetchData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete course");
    }
  };

  const activeCourses = courses.filter((c) => c.status === "active").length;
  const assignedCourses = courses.filter((c) => !!c.faculty).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="institution-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Course Management
            </h1>
            <p className="text-sm text-slate-400">
              Courses in your institution with assigned faculty and department
            </p>
          </div>
          <button onClick={openCreate} className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Add Course
          </button>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800">{success}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card">
            <div className="text-sm text-gray-600">Total Courses</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {courses.length}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600">Active Courses</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {activeCourses}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600">Faculty Assigned</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {assignedCourses}
            </div>
          </div>
        </div>

        <div className="card mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by code, name, department, or faculty"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input pl-10"
              />
            </div>
            <select
              className="form-input w-full md:w-48"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="card overflow-hidden p-0">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading courses...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No courses found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Course
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Department
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Assigned Faculty
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Semester
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Students
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map((course) => (
                    <tr
                      key={course._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {course.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {course.code}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {course.department || "-"}
                      </td>
                      <td className="py-3 px-4">
                        {course.faculty ? (
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {course.faculty.firstName}{" "}
                              {course.faculty.lastName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {course.faculty.department ||
                                course.department ||
                                "No department"}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">
                            Not assigned
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {course.semester || "-"}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {course.students?.length || 0}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            course.status === "active"
                              ? "bg-green-100 text-green-700"
                              : course.status === "completed"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(course)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(course._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingCourse ? "Edit Course" : "Add Course"}
              </h2>
              <button
                onClick={resetModal}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Course Code *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Course Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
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
                  <label className="form-label">Assign Faculty</label>
                  <select
                    className="form-input"
                    value={form.faculty}
                    onChange={(e) =>
                      setForm({ ...form, faculty: e.target.value })
                    }
                  >
                    <option value="">Unassigned</option>
                    {faculty.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.firstName} {member.lastName}
                        {member.department ? ` (${member.department})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Semester</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      className="form-input pl-9"
                      value={form.semester}
                      onChange={(e) =>
                        setForm({ ...form, semester: e.target.value })
                      }
                      placeholder="e.g. 5"
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Credits</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={form.credits}
                    onChange={(e) =>
                      setForm({ ...form, credits: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Optional"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={resetModal}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? editingCourse
                      ? "Updating..."
                      : "Creating..."
                    : editingCourse
                      ? "Update Course"
                      : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
