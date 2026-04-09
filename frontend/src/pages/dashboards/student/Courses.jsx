import { useState, useEffect } from "react";
import Pagination, { paginate } from "../../../components/common/Pagination";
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
  Edit2,
  Award,
  Calendar,
  Link,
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
  {
    id: "nptel",
    name: "NPTEL",
    icon: "🏛️",
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
    url: "https://nptel.ac.in",
    placeholder: "https://nptel.ac.in/user/username",
  },
  {
    id: "youtube",
    name: "YouTube Learning",
    icon: "▶️",
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    url: "https://youtube.com",
    placeholder: "https://youtube.com/@channel",
  },
];

const inputCls =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [coursePlatformLinks, setCoursePlatformLinks] = useState({});
  const [certifications, setCertifications] = useState([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Modals
  const [showLinksModal, setShowLinksModal] = useState(false);
  const [linkModal, setLinkModal] = useState(null); // { platformId, url }
  const [linkDraft, setLinkDraft] = useState({});
  const [certModal, setCertModal] = useState(null); // null | { name, issuingOrganization, issuedDate, expiryDate, credentialUrl, skills }
  const [coursePage, setCoursePage] = useState(1);
  const [certPage, setCertPage] = useState(1);

  useEffect(() => {
    setCoursePage(1);
  }, [search, filter]);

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
        const profile = profileRes.data?.data;
        if (profile?.coursePlatformLinks)
          setCoursePlatformLinks(profile.coursePlatformLinks);
        if (profile?.certifications) setCertifications(profile.certifications);
      } catch {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const flash = (msg, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => (isError ? setError("") : setSuccess("")), 2500);
  };

  const handleSaveAllLinks = async () => {
    try {
      setSaving(true);
      setError("");
      const merged = { ...coursePlatformLinks, ...linkDraft };
      Object.keys(merged).forEach((k) => {
        if (!merged[k]?.trim()) delete merged[k];
      });
      await profileService.updateBasic({ coursePlatformLinks: merged });
      setCoursePlatformLinks(merged);
      setShowLinksModal(false);
      flash("Platform links saved!");
    } catch {
      flash("Failed to save links.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSingleLink = async () => {
    if (!linkModal) return;
    try {
      setSaving(true);
      setError("");
      const merged = { ...coursePlatformLinks };
      const url = linkModal.url?.trim();
      if (url) merged[linkModal.platformId] = url;
      else delete merged[linkModal.platformId];
      await profileService.updateBasic({ coursePlatformLinks: merged });
      setCoursePlatformLinks(merged);
      setLinkModal(null);
      flash(url ? "Link saved!" : "Link removed!");
    } catch {
      flash("Failed to save.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveLink = async (platformId) => {
    if (!window.confirm("Remove this platform link?")) return;
    try {
      setSaving(true);
      const merged = { ...coursePlatformLinks };
      delete merged[platformId];
      await profileService.updateBasic({ coursePlatformLinks: merged });
      setCoursePlatformLinks(merged);
      flash("Link removed!");
    } catch {
      flash("Failed to remove.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCert = async () => {
    if (!certModal) return;
    const { _id, ...data } = certModal;
    if (!data.name?.trim()) {
      flash("Certificate name is required.", true);
      return;
    }
    try {
      setSaving(true);
      setError("");
      const res = await profileService.addCertification(data);
      setCertifications(res.data?.data?.certifications ?? certifications);
      setCertModal(null);
      flash("Certificate added!");
    } catch {
      flash("Failed to save certificate.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm("Remove this certificate?")) return;
    try {
      setSaving(true);
      const res = await profileService.deleteCertification(id);
      setCertifications(
        res.data?.data?.certifications ??
          certifications.filter((c) => c._id !== id),
      );
      flash("Certificate removed!");
    } catch {
      flash("Failed to remove.", true);
    } finally {
      setSaving(false);
    }
  };

  const assignmentsByCourse = assignments.reduce((acc, a) => {
    const key = a.course?._id || a.course || "unknown";
    if (!acc[key]) acc[key] = { total: 0, pending: 0 };
    acc[key].total++;
    if (a.status === "active") acc[key].pending++;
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
  const linkedPlatforms = COURSE_PLATFORMS.filter(
    (p) => coursePlatformLinks[p.id],
  );
  const unlinkedPlatforms = COURSE_PLATFORMS.filter(
    (p) => !coursePlatformLinks[p.id],
  );

  const { slice: courseSlice, totalPages: courseTotalPages } = paginate(
    filtered,
    coursePage,
    6,
  );
  const { slice: certSlice, totalPages: certTotalPages } = paginate(
    certifications,
    certPage,
    6,
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 mb-0.5 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-600" /> My Courses
          </h1>
          <p className="text-sm text-slate-400">
            View all your enrolled courses and track online learning profiles
          </p>
        </div>

        {/* Alerts */}
        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700">
            <Check className="w-4 h-4 shrink-0" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Active Courses",
              value: activeCourses,
              cls: "text-indigo-600",
            },
            {
              label: "Total Assignments",
              value: totalAssignments,
              cls: "text-slate-800",
            },
            {
              label: "Pending Assignments",
              value: pendingAssignments,
              cls: "text-amber-600",
            },
          ].map(({ label, value, cls }) => (
            <div
              key={label}
              className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
            >
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className={`text-2xl font-bold ${cls}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Online Course Platforms */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-500" /> Online Learning
                Platforms
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {linkedPlatforms.length} of {COURSE_PLATFORMS.length} platforms
                linked
              </p>
            </div>
            <button
              onClick={() => {
                setLinkDraft({ ...coursePlatformLinks });
                setShowLinksModal(true);
              }}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Manage Links
            </button>
          </div>

          {linkedPlatforms.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-4">
              {linkedPlatforms.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 rounded-xl border ${p.border} ${p.bg} p-3`}
                >
                  <span className="text-xl shrink-0">{p.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold ${p.color}`}>{p.name}</p>
                    <a
                      href={coursePlatformLinks[p.id]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-0.5 text-[10px] text-slate-400 hover:text-indigo-600 truncate"
                    >
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">
                        {coursePlatformLinks[p.id].replace(/^https?:\/\//, "")}
                      </span>
                    </a>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      onClick={() =>
                        setLinkModal({
                          platformId: p.id,
                          url: coursePlatformLinks[p.id],
                        })
                      }
                      className="p-1 rounded text-slate-300 hover:text-indigo-600 hover:bg-indigo-50"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleRemoveLink(p.id)}
                      disabled={saving}
                      className="p-1 rounded text-slate-300 hover:text-red-500 hover:bg-red-50"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certificates Showcase */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" /> Certificates
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Add certificates from online courses to showcase your learning
              </p>
            </div>
            <button
              onClick={() =>
                setCertModal({
                  name: "",
                  issuingOrganization: "",
                  issuedDate: "",
                  expiryDate: "",
                  credentialUrl: "",
                  skills: [],
                })
              }
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Certificate
            </button>
          </div>

          {certifications.length === 0 ? (
            <div className="py-8 text-center border-2 border-dashed border-gray-100 rounded-xl">
              <Award className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-slate-400">
                No certificates added yet
              </p>
              <button
                onClick={() =>
                  setCertModal({
                    name: "",
                    issuingOrganization: "",
                    issuedDate: "",
                    expiryDate: "",
                    credentialUrl: "",
                    skills: [],
                  })
                }
                className="mt-3 text-xs text-indigo-600 hover:underline flex items-center gap-1 mx-auto"
              >
                <Plus className="w-3.5 h-3.5" /> Add your first certificate
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {certSlice.map((cert) => (
                  <div
                    key={cert._id}
                    className="rounded-xl border border-gray-100 p-4 flex flex-col gap-2 hover:border-indigo-200 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 leading-snug">
                            {cert.name}
                          </p>
                          {cert.issuingOrganization && (
                            <p className="text-xs text-slate-500 mt-0.5">
                              {cert.issuingOrganization}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteCert(cert._id)}
                        disabled={saving}
                        className="shrink-0 p-1 rounded text-slate-200 hover:text-red-400 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {(cert.issuedDate || cert.expiryDate) && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {cert.issuedDate &&
                          new Date(cert.issuedDate).toLocaleDateString(
                            "en-IN",
                            {
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        {cert.expiryDate &&
                          ` – ${new Date(cert.expiryDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`}
                      </div>
                    )}

                    {cert.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {cert.skills.slice(0, 3).map((s, i) => (
                          <span
                            key={i}
                            className="rounded-full bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[10px] text-indigo-600"
                          >
                            {s}
                          </span>
                        ))}
                        {cert.skills.length > 3 && (
                          <span className="text-[10px] text-slate-400">
                            +{cert.skills.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-indigo-600 hover:underline mt-auto pt-1"
                      >
                        <Link className="w-3 h-3" /> View credential
                      </a>
                    )}
                  </div>
                ))}
              </div>
              <Pagination
                page={certPage}
                totalPages={certTotalPages}
                onPage={setCertPage}
              />
            </>
          )}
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
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {courseSlice.map((course) => {
                const cStats = assignmentsByCourse[course._id] || {
                  total: 0,
                  pending: 0,
                };
                return (
                  <div
                    key={course._id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3"
                  >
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

                    {course.instructor && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Users className="w-3.5 h-3.5" />
                        {typeof course.instructor === "string"
                          ? course.instructor
                          : `${course.instructor.firstName || ""} ${course.instructor.lastName || ""}`.trim() ||
                            "Faculty"}
                      </div>
                    )}

                    {course.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      {course.credits && (
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5" />{" "}
                          {course.credits} Credits
                        </span>
                      )}
                      {course.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {course.duration}
                        </span>
                      )}
                    </div>

                    <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1 text-slate-600">
                          <FileText className="w-3.5 h-3.5" /> {cStats.total}{" "}
                          assignments
                        </span>
                        {cStats.pending > 0 && (
                          <span className="flex items-center gap-1 text-amber-600">
                            <AlertCircle className="w-3.5 h-3.5" />{" "}
                            {cStats.pending} pending
                          </span>
                        )}
                        {cStats.pending === 0 && cStats.total > 0 && (
                          <span className="flex items-center gap-1 text-emerald-600">
                            <CheckCircle className="w-3.5 h-3.5" /> All done
                          </span>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                );
              })}
            </div>
            <Pagination
              page={coursePage}
              totalPages={courseTotalPages}
              onPage={setCoursePage}
            />
          </>
        )}
      </div>

      {/* Manage All Links Modal */}
      {showLinksModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-800">
                Manage Platform Links
              </h3>
              <button
                onClick={() => setShowLinksModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto p-5 space-y-4">
              {COURSE_PLATFORMS.map((p) => (
                <div key={p.id}>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <span>{p.icon}</span> {p.name}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="url"
                      placeholder={p.placeholder}
                      value={linkDraft[p.id] ?? coursePlatformLinks[p.id] ?? ""}
                      onChange={(e) =>
                        setLinkDraft((prev) => ({
                          ...prev,
                          [p.id]: e.target.value,
                        }))
                      }
                      className={inputCls}
                    />
                    {(linkDraft[p.id] ?? coursePlatformLinks[p.id]) && (
                      <button
                        type="button"
                        onClick={() =>
                          setLinkDraft((prev) => ({ ...prev, [p.id]: "" }))
                        }
                        className="absolute right-2.5 text-slate-300 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 border-t border-gray-100 px-5 py-4">
              <button
                onClick={handleSaveAllLinks}
                disabled={saving}
                className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save All Links"}
              </button>
              <button
                onClick={() => setShowLinksModal(false)}
                className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Certificate Modal */}
      {certModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Award className="w-4 h-4 text-amber-500" /> Add Certificate
              </h3>
              <button
                onClick={() => setCertModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Certificate / Course Name{" "}
                  <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Machine Learning Specialization"
                  value={certModal.name}
                  onChange={(e) =>
                    setCertModal((p) => ({ ...p, name: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Issuing Organization
                </label>
                <input
                  type="text"
                  placeholder="e.g. Coursera, Udemy, NPTEL"
                  value={certModal.issuingOrganization}
                  onChange={(e) =>
                    setCertModal((p) => ({
                      ...p,
                      issuingOrganization: e.target.value,
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={certModal.issuedDate}
                    onChange={(e) =>
                      setCertModal((p) => ({
                        ...p,
                        issuedDate: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={certModal.expiryDate}
                    onChange={(e) =>
                      setCertModal((p) => ({
                        ...p,
                        expiryDate: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Link className="w-3.5 h-3.5" /> Certificate / Credential URL
                </label>
                <input
                  type="url"
                  placeholder="https://coursera.org/verify/... or https://udemy.com/certificate/..."
                  value={certModal.credentialUrl}
                  onChange={(e) =>
                    setCertModal((p) => ({
                      ...p,
                      credentialUrl: e.target.value,
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Skills (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Python, Machine Learning, Deep Learning"
                  value={
                    Array.isArray(certModal.skills)
                      ? certModal.skills.join(", ")
                      : ""
                  }
                  onChange={(e) =>
                    setCertModal((p) => ({
                      ...p,
                      skills: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleSaveCert}
                  disabled={saving}
                  className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save Certificate"}
                </button>
                <button
                  onClick={() => setCertModal(null)}
                  className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Single Link Edit Modal */}
      {linkModal &&
        (() => {
          const p = COURSE_PLATFORMS.find(
            (pl) => pl.id === linkModal.platformId,
          );
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <span>{p?.icon}</span> {p?.name}
                  </h3>
                  <button
                    onClick={() => setLinkModal(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Profile URL
                    </label>
                    <input
                      type="url"
                      autoFocus
                      placeholder={p?.placeholder}
                      value={linkModal.url}
                      onChange={(e) =>
                        setLinkModal((prev) => ({
                          ...prev,
                          url: e.target.value,
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveSingleLink}
                      disabled={saving}
                      className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {saving ? "Saving…" : "Save"}
                    </button>
                    <button
                      onClick={() => setLinkModal(null)}
                      className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
