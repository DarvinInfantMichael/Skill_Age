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
  Plus,
  Calendar,
  Clock,
  TrendingUp,
  X,
  AlertCircle,
} from "lucide-react";
import { courseService } from "../../../services";

export default function FacultyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    semester: "",
    credits: 3,
    totalLectures: 40,
  });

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
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await courseService.getAll();
      setCourses(res.data.data || []);
    } catch {
      setError("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await courseService.create(formData);
      setSuccess("Course created!");
      setShowModal(false);
      fetchCourses();
      setFormData({
        code: "",
        name: "",
        description: "",
        semester: "",
        credits: 3,
        totalLectures: 40,
      });
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create course");
    }
  };

  const totalStudents = courses.reduce(
    (t, c) => t + (c.students?.length || 0),
    0,
  );
  const activeCourses = courses.filter((c) => c.status === "active");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              My Courses
            </h1>
            <p className="text-sm text-slate-400">
              Manage your courses and curriculum
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary"
          >
            <Plus className="w-5 h-5" />
            Add New Course
          </button>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <p className="text-green-800">{success}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Courses</span>
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {courses.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Students</span>
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {totalStudents}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Active Courses</span>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {activeCourses.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Credits</span>
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {courses.reduce((t, c) => t + (c.credits || 0), 0)}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading courses...</p>
          </div>
        ) : (
          <>
            {/* Courses Grid */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              {courses.map((course) => {
                const progress =
                  course.totalLectures > 0
                    ? Math.round(
                        (course.completedLectures / course.totalLectures) * 100,
                      )
                    : 0;
                return (
                  <div
                    key={course._id}
                    className="card hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="text-sm font-mono text-gray-600 mb-1">
                          {course.code}
                        </div>
                        <h3 className="text-xl font-bold mb-1">
                          {course.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {course.semester || "N/A"}
                        </p>
                      </div>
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
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">
                          {course.students?.length || 0}
                        </div>
                        <div className="text-xs text-gray-600">Students</div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">
                          {course.credits || 0}
                        </div>
                        <div className="text-xs text-gray-600">Credits</div>
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">Course Progress</span>
                        <span className="font-semibold">{progress}%</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {course.completedLectures || 0} of{" "}
                        {course.totalLectures || 0} lectures completed
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {courses.length === 0 && (
              <div className="card text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  No courses yet. Create your first course!
                </p>
              </div>
            )}
          </>
        )}

        {/* Create Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
              <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Create Course</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Course Code *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.code}
                      onChange={(e) =>
                        setFormData({ ...formData, code: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Course Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    rows="2"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="form-label">Semester</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.semester}
                      onChange={(e) =>
                        setFormData({ ...formData, semester: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Credits</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.credits}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          credits: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Total Lectures</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.totalLectures}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          totalLectures: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Course
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
