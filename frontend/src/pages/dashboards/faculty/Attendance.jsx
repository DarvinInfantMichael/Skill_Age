import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  Users, CheckCircle, XCircle, Clock, Search, ChevronDown, Save, AlertCircle, Check,
} from "lucide-react";
import { facultyMenuItems } from "../../../constants/facultyMenu";
import { courseService, academicService } from "../../../services";
import axiosInstance from "../../../utils/axiosInstance";

export default function FacultyAttendance() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    courseService.getAll().then((res) => {
      const list = res.data.data || [];
      setCourses(list);
      if (list.length > 0) setSelectedCourse(list[0]);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedCourse) return;
    const enrolled = selectedCourse.students || [];
    setStudents(enrolled);
    // Default all to present
    const init = {};
    enrolled.forEach((s) => {
      const id = s._id || s;
      init[id] = "present";
    });
    setAttendance(init);
  }, [selectedCourse]);

  const toggle = (id) => {
    setAttendance((prev) => ({
      ...prev,
      [id]: prev[id] === "present" ? "absent" : prev[id] === "absent" ? "late" : "present",
    }));
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach((s) => { updated[s._id || s] = status; });
    setAttendance(updated);
  };

  const handleSave = async () => {
    if (!selectedCourse) return;
    try {
      setSaving(true);
      setError("");
      const records = Object.entries(attendance).map(([studentId, status]) => ({
        studentId,
        status,
        date,
        courseId: selectedCourse._id,
      }));
      await axiosInstance.post("/academics/attendance", {
        courseId: selectedCourse._id,
        date,
        records,
      });
      setSuccess("Attendance saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save attendance");
    } finally {
      setSaving(false);
    }
  };

  const filtered = students.filter((s) => {
    const name = `${s.firstName || ""} ${s.lastName || ""}`.toLowerCase();
    return !search || name.includes(search.toLowerCase()) || (s.studentId || "").toLowerCase().includes(search.toLowerCase());
  });

  const presentCount = Object.values(attendance).filter((v) => v === "present").length;
  const absentCount = Object.values(attendance).filter((v) => v === "absent").length;
  const lateCount = Object.values(attendance).filter((v) => v === "late").length;

  const statusIcon = (status) => {
    if (status === "present") return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    if (status === "absent") return <XCircle className="w-5 h-5 text-red-500" />;
    return <Clock className="w-5 h-5 text-amber-500" />;
  };

  const statusBg = (status) => {
    if (status === "present") return "bg-emerald-50 border-emerald-200";
    if (status === "absent") return "bg-red-50 border-red-200";
    return "bg-amber-50 border-amber-200";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={facultyMenuItems} />
      <div className="dashboard-content">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Attendance</h1>
            <p className="text-sm text-slate-400">Mark and track student attendance per course</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !selectedCourse || students.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving…" : "Save Attendance"}
          </button>
        </div>

        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700">
            <Check className="w-4 h-4" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {/* Controls */}
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Course</label>
            <div className="relative">
              <select
                value={selectedCourse?._id || ""}
                onChange={(e) => {
                  const c = courses.find((c) => c._id === e.target.value);
                  setSelectedCourse(c || null);
                }}
                className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 pr-8"
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.code} — {c.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Search Student</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Name or ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Present", count: presentCount, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
            { label: "Absent", count: absentCount, color: "text-red-600", bg: "bg-red-50 border-red-200" },
            { label: "Late", count: lateCount, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
          ].map(({ label, count, color, bg }) => (
            <div key={label} className={`rounded-xl border p-4 ${bg}`}>
              <p className={`text-2xl font-bold ${color}`}>{count}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 mb-4">
          <button onClick={() => markAll("present")} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 font-semibold hover:bg-emerald-200 transition-colors">
            Mark All Present
          </button>
          <button onClick={() => markAll("absent")} className="text-xs px-3 py-1.5 rounded-lg bg-red-100 text-red-700 font-semibold hover:bg-red-200 transition-colors">
            Mark All Absent
          </button>
        </div>

        {/* Student list */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
          </div>
        ) : !selectedCourse ? (
          <div className="text-center py-12 text-slate-400 text-sm">Select a course to mark attendance</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            {students.length === 0 ? "No students enrolled in this course" : "No students match your search"}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((student) => {
              const id = student._id || student;
              const status = attendance[id] || "present";
              return (
                <div
                  key={id}
                  onClick={() => toggle(id)}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all hover:shadow-sm ${statusBg(status)}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm shrink-0">
                      {(student.firstName?.[0] || "?")}{(student.lastName?.[0] || "")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {student.firstName} {student.lastName}
                      </p>
                      <p className="text-xs text-slate-400">{student.studentId || student.email || id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold capitalize ${
                      status === "present" ? "text-emerald-600" : status === "absent" ? "text-red-600" : "text-amber-600"
                    }`}>
                      {status}
                    </span>
                    {statusIcon(status)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-xs text-slate-400 text-center">Click a student to cycle: Present → Absent → Late</p>
      </div>
    </div>
  );
}
