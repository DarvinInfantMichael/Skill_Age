import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  BookOpen,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  GraduationCap,
  FileText,
  ChevronRight,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import {
  courseService,
  assignmentService,
  profileService,
} from "../../../services";

function statusBadge(status) {
  if (status === "active")
    return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  if (status === "completed")
    return "bg-blue-100 text-blue-700 border border-blue-200";
  return "bg-gray-100 text-gray-600 border border-gray-200";
}

const COURSE_PLATFORMS = [
  {
    id: "coursera",
    name: "Coursera",
    icon: "🎓",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    url: "https://coursera.org",
    placeholder: "https://coursera.org/user/username",
  },
  {
    id: "udemy",
    name: "Udemy",
    icon: "📚",
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-200",
    url: "https://udemy.com",
    placeholder: "https://udemy.com/user/username",
  },
  {
    id: "edx",
    name: "edX",
    icon: "🎯",
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    url: "https://edx.org",
    placeholder: "https://edx.org/profile/username",
  },
  {
    id: "udacity",
    name: "Udacity",
    icon: "🚀",
    color: "text-cyan-600",
    bg: "bg-cyan-50",
    border: "border-cyan-200",
    url: "https://udacity.com",
    placeholder: "https://udacity.com/profile/username",
  },
  {
    id: "pluralsight",
    name: "Pluralsight",
    icon: "💡",
    color: "text-pink-600",
    bg: "bg-pink-50",
    border: "border-pink-200",
    url: "https://pluralsight.com",
    placeholder: "https://app.pluralsight.com/profile/username",
  },
  {
    id: "linkedin",
    name: "LinkedIn Learning",
    icon: "💼",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-300",
    url: "https://linkedin.com/learning",
    placeholder: "https://linkedin.com/in/username",
  },
];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  
  // Course platform links state
  const [coursePlatformLinks, setCoursePlatformLinks] = useState({});
  const [editingLinks, setEditingLinks] = useState(false);
  const [linkDraft, setLinkDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [courseRes, assignRes, profileRes] = await Promise.all([
          courseService.getAll().catch(() => ({ data: { data: [] } })),
          assignmentService.getAll().catch(() => ({ data: { data: [] } })),
          profileService.getMe().catch(() => ({ data: { data: null } })),
        ]);
        setCourses(courseRes.data.data || []);
        setAssignments(assignRes.data.data || []);
        
        // Load course platform links from profile
        const profile = profileRes.data?.data;
        if (profile?.coursePlatformLinks) {
          setCoursePlatformLinks(profile.coursePlatformLinks);
        }
      } catch {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSaveLinks = async () => {
    try {
      setSaving(true);
      setError("");
      await profileService.updateBasic({ 
        coursePlatformLinks: { ...coursePlatformLinks, ...linkDraft } 
      });
      setCoursePlatformLinks({ ...coursePlatformLinks, ...linkDraft });
      setLinkDraft({});
      setEditingLinks(false);
      setSuccess("Course platform links saved!");
      setTimeout(() => setSuccess(""), 2500);
    } catch {
      setError("Failed to save links.");
    } finally {
      setSaving(false);
    }
  };

  const assignmentsByCourse = assignments.reduce((acc, a) => {
    const key = a.course?._id || a.course || "unknown";
    if (!acc[key]) acc[key] = { total: 0, pending: 0, graded: 0 };
    acc[key].total++;
    if (a.status === "active") acc[key].pending++;
    if (a.submissions?.some((s) => s.grade != null)) acc[key].graded++;
    return acc;
  }, {});

  const filtered = courses.filter((c) => {
    const matchSearch =
      !search ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.code?.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor?.toLowerCase().includes(search.toLowerCase());
    if (filter === "active") return matchSearch && c.status === "active";
    if (filter === "completed") return matchSearch && c.status === "completed";
    return matchSearch;
  });

  const activeCourses = courses.filter((c) => c.status === "active").length;
  const totalAssignments = assignments.length;
  const pendingAssignments = assignments.filter(
    (a) => a.status === "active",
  ).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 mb-0.5 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-600" />
            My Courses
          </h1>
          <p className="text-sm text-slate-400">
            View all your enrolled courses and related assignments
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 mb-1">Active Courses</p>
            <p className="text-2xl font-bold text-indigo-600">
              {activeCourses}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 mb-1">Total Assignments</p>
            <p className="text-2xl font-bold text-slate-800">
              {totalAssignments}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 mb-1">Pending Assignments</p>
            <p className="text-2xl font-bold text-amber-600">
              {pendingAssignments}
            </p>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
            />
          </div>
          <div className="flex gap-2">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
                  filter === f
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Online Course Platforms Integration */}
        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700">
            <Check className="w-4 h-4" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            <X className="w-4 h-4" /> {error}
          </div>
        )}

        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-200 shadow-sm p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-indigo-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Online Course Platforms
              </h3>
              <p className="text-xs text-indigo-700/80 mt-0.5">
                Link your profiles from Coursera, Udemy, edX, and other learning platforms
              </p>
            </div>
            <button
              onClick={() => {
                setLinkDraft({ ...coursePlatformLinks });
                setEditingLinks(true);
              }}
              className="flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 bg-white border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-50 transition-all"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Links
            </button>
          </div>

          {editingLinks ? (
            <div className="space-y-3 bg-white rounded-xl p-4 border border-indigo-100">
              {COURSE_PLATFORMS.map((platform) => (
                <div key={platform.id} className="flex items-center gap-3">
                  <span className="text-lg">{platform.icon}</span>
                  <label className="w-32 text-xs font-medium text-slate-700 shrink-0">
                    {platform.name}
                  </label>
                  <input
                    type="url"
                    placeholder={platform.placeholder}
                    value={linkDraft[platform.id] || ""}
                    onChange={(e) =>
                      setLinkDraft((prev) => ({
                        ...prev,
                        [platform.id]: e.target.value,
                      }))
                    }
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                  {linkDraft[platform.id] && (
                    <button
                      onClick={() =>
                        setLinkDraft((prev) => ({ ...prev, [platform.id]: "" }))
                      }
                      className="p-1 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-red-400 hover:text-red-600" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleSaveLinks}
                  disabled={saving}
                  className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save Links"}
                </button>
                <button
                  onClick={() => setEditingLinks(false)}
                  className="px-4 py-1.5 border border-gray-200 text-gray-600 text-xs rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {COURSE_PLATFORMS.map((platform) => {
                const url = coursePlatformLinks[platform.id];
                return (
                  <a
                    key={platform.id}
                    href={url || platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-all hover:shadow-md ${platform.bg} ${platform.border} ${url ? "ring-2 ring-offset-1 ring-indigo-300" : ""}`}
                  >
                    <span className="text-2xl">{platform.icon}</span>
                    <div className="text-center">
                      <p className={`text-xs font-bold ${platform.color}`}>
                        {platform.name}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {url ? "✓ Linked" : "Not linked"}
                      </p>
                    </div>
                    <ExternalLink
                      className={`w-3 h-3 ${platform.color} opacity-60`}
                    />
                  </a>
                );
              })}
            </div>
          )}

          <div className="mt-4 p-3 bg-white/60 rounded-lg border border-indigo-100">
            <p className="text-xs text-indigo-800">
              💡 <strong>Tip:</strong> Add your course platform profiles to showcase your continuous learning journey. 
              These links will be visible on your profile and can help during placements.
            </p>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
            />
          </div>
          <div className="flex gap-2">
            {["all", "active", "completed"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
                  filter === f
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Course List */}
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading courses…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <BookOpen className="w-12 h-12 mx-auto text-gray-200 mb-3" />
            <p className="text-slate-500 text-sm">
              {search
                ? "No courses match your search."
                : "No courses enrolled yet."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((course) => {
              const stats = assignmentsByCourse[course._id] || {
                total: 0,
                pending: 0,
                graded: 0,
              };
              return (
                <div
                  key={course._id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3"
                >
                  {/* Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 text-sm leading-snug truncate">
                        {course.name || "Untitled Course"}
                      </h3>
                      {course.code && (
                        <p className="text-xs text-slate-400 mt-0.5">
                          {course.code}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusBadge(course.status)}`}
                    >
                      {course.status || "active"}
                    </span>
                  </div>

                  {/* Instructor */}
                  {course.instructor && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Users className="w-3.5 h-3.5" />
                      {typeof course.instructor === "string"
                        ? course.instructor
                        : `${course.instructor.firstName || ""} ${course.instructor.lastName || ""}`.trim() ||
                          "Faculty"}
                    </div>
                  )}

                  {/* Description */}
                  {course.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  )}

                  {/* Credits / Duration */}
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    {course.credits && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5" />
                        {course.credits} Credits
                      </span>
                    )}
                    {course.duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {course.duration}
                      </span>
                    )}
                  </div>

                  {/* Assignments */}
                  <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-slate-600">
                        <FileText className="w-3.5 h-3.5" />
                        {stats.total} assignments
                      </span>
                      {stats.pending > 0 && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {stats.pending} pending
                        </span>
                      )}
                      {stats.pending === 0 && stats.total > 0 && (
                        <span className="flex items-center gap-1 text-emerald-600">
                          <CheckCircle className="w-3.5 h-3.5" />
                          All done
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
