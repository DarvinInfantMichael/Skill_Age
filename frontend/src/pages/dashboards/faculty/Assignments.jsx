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
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  Trash2,
} from "lucide-react";
import { assignmentService, courseService } from "../../../services";

export default function FacultyAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course: "",
    dueDate: "",
    totalMarks: 100,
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
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assignRes, courseRes] = await Promise.all([
        assignmentService.getAll().catch(() => ({ data: { data: [] } })),
        courseService.getAll().catch(() => ({ data: { data: [] } })),
      ]);
      setAssignments(assignRes.data.data || []);
      setCourses(courseRes.data.data || []);
    } catch {
      setError("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await assignmentService.create(formData);
      setSuccess("Assignment created!");
      setShowModal(false);
      fetchData();
      setFormData({
        title: "",
        description: "",
        course: "",
        dueDate: "",
        totalMarks: 100,
      });
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create assignment");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;
    try {
      await assignmentService.delete(id);
      setSuccess("Assignment deleted");
      fetchData();
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Failed to delete");
    }
  };

  const activeAssignments = assignments.filter((a) => a.status === "active");
  const completedAssignments = assignments.filter(
    (a) => a.status === "completed",
  );
  const pendingReviews = assignments.reduce(
    (t, a) =>
      t + (a.submissions?.filter((s) => s.status === "submitted").length || 0),
    0,
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Assignments 📝
            </h1>
            <p className="text-sm text-slate-400">Create and grade assignments</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary"
          >
            <Plus className="w-5 h-5" />
            Create Assignment
          </button>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Assignments</span>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {assignments.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Active</span>
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">
              {activeAssignments.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Pending Review</span>
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="text-3xl font-bold text-yellow-600">
              {pendingReviews}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Completed</span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">
              {completedAssignments.length}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading assignments...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment) => {
              const submitted = assignment.submissions?.length || 0;
              const totalStudents =
                courses.find(
                  (c) =>
                    c._id === (assignment.course?._id || assignment.course),
                )?.students?.length || submitted;
              const pending = totalStudents - submitted;
              const isCompleted = assignment.status === "completed";
              const progress =
                totalStudents > 0
                  ? Math.round((submitted / totalStudents) * 100)
                  : 0;

              return (
                <div
                  key={assignment._id}
                  className={`card ${isCompleted ? "bg-green-50 border-2 border-green-200" : "bg-white"}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">
                          {assignment.title}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            isCompleted
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {isCompleted ? "Completed" : "Active"}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2">
                        {assignment.course?.name || "Course"}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Due:{" "}
                            {new Date(assignment.dueDate).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(assignment._id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5 text-red-600" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {submitted}
                      </div>
                      <div className="text-sm text-gray-600">Submitted</div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {Math.max(0, pending)}
                      </div>
                      <div className="text-sm text-gray-600">Pending</div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-800">
                        {assignment.totalMarks || 100}
                      </div>
                      <div className="text-sm text-gray-600">Total Marks</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">Submission Progress</span>
                      <span className="font-semibold">{progress}%</span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}

            {assignments.length === 0 && (
              <div className="card text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  No assignments yet. Create your first assignment!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Create Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
              <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Create Assignment</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="form-label">Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                  />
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Course *</label>
                    <select
                      className="form-input"
                      value={formData.course}
                      onChange={(e) =>
                        setFormData({ ...formData, course: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Course</option>
                      {courses.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.code} - {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Due Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.dueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, dueDate: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Total Marks</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.totalMarks}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        totalMarks: parseInt(e.target.value),
                      })
                    }
                  />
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
                    Create Assignment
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
