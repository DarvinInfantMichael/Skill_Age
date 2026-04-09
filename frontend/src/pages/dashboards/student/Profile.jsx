import { useState, useEffect, useRef } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  AlertCircle,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Code,
  Edit2,
  ExternalLink,
  FileText,
  Download,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  MapPin,
  Phone,
  Plus,
  Target,
  Trash2,
  Trophy,
  Upload,
  User,
  X,
} from "lucide-react";
import { profileService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";
import Pagination, { paginate } from "../../../components/common/Pagination";

// ─── constants ────────────────────────────────────────────────────────────────

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "personal", label: "Personal Info" },
  { id: "academic", label: "Academic History" },
  { id: "skills", label: "Skills & Certs" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "placements", label: "Placements" },
  { id: "preferences", label: "Career Preferences" },
  { id: "online", label: "Online Profiles" },
];

const ONLINE_PLATFORMS = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "github", label: "GitHub" },
  { key: "portfolio", label: "Portfolio / Website" },
  { key: "leetcode", label: "LeetCode" },
  { key: "hackerrank", label: "HackerRank" },
  { key: "codechef", label: "CodeChef" },
  { key: "codeforces", label: "Codeforces" },
  { key: "gfg", label: "GeeksForGeeks" },
  { key: "hackerearth", label: "HackerEarth" },
  { key: "kaggle", label: "Kaggle" },
];

const inputCls =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

// ─── micro components ─────────────────────────────────────────────────────────

function SectionCard({ id, sectionRef, title, description, action, children }) {
  return (
    <section ref={sectionRef} id={id} className="scroll-mt-6">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
            {description && (
              <p className="mt-0.5 text-xs text-slate-400">{description}</p>
            )}
          </div>
          {action}
        </div>
        <div className="p-6">{children}</div>
      </div>
    </section>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function EmptySlate({ message, action }) {
  return (
    <div className="py-8 text-center">
      <p className="text-sm text-slate-400">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

function ScoreBar({ label, value, max }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-700">
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-1.5 rounded-full bg-indigo-500 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm text-slate-700">{value}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Applied: "bg-blue-50 text-blue-700",
    "Under Review": "bg-yellow-50 text-yellow-700",
    Shortlisted: "bg-emerald-50 text-emerald-700",
    "Interview Scheduled": "bg-violet-50 text-violet-700",
    "Technical Round": "bg-indigo-50 text-indigo-700",
    "HR Round": "bg-cyan-50 text-cyan-700",
    "Final Round": "bg-purple-50 text-purple-700",
    "Offer Received": "bg-emerald-50 text-emerald-700",
    "Offer Accepted": "bg-green-50 text-green-700",
    "Offer Rejected": "bg-slate-50 text-slate-600",
    Rejected: "bg-red-50 text-red-600",
    Withdrawn: "bg-gray-50 text-gray-500",
  };
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status] ?? "bg-gray-50 text-gray-600"}`}
    >
      {status}
    </span>
  );
}

// ─── main ─────────────────────────────────────────────────────────────────────

export default function Profile() {
  const [activeSection, setActiveSection] = useState("overview");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [formData, setFormData] = useState({});
  const avatarInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  // Pagination state for long sections
  const [projPage, setProjPage] = useState(1);
  const [internPage, setInternPage] = useState(1);
  const [hackPage, setHackPage] = useState(1);
  const [pubPage, setPubPage] = useState(1);
  const [certPage, setCertPage] = useState(1);
  const [appPage, setAppPage] = useState(1);

  // Section refs (rules of hooks — must be declared unconditionally)
  const overviewRef = useRef(null);
  const personalRef = useRef(null);
  const academicRef = useRef(null);
  const skillsRef = useRef(null);
  const projectsRef = useRef(null);
  const experienceRef = useRef(null);
  const achievementsRef = useRef(null);
  const placementsRef = useRef(null);
  const preferencesRef = useRef(null);
  const onlineRef = useRef(null);

  const sectionRefs = {
    overview: overviewRef,
    personal: personalRef,
    academic: academicRef,
    skills: skillsRef,
    projects: projectsRef,
    experience: experienceRef,
    achievements: achievementsRef,
    placements: placementsRef,
    preferences: preferencesRef,
    online: onlineRef,
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Intersection observer — track which section is in view
  useEffect(() => {
    if (!profile) return;
    const observers = SECTIONS.map(({ id }) => {
      const el = sectionRefs[id]?.current;
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-30% 0px -60% 0px" },
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollTo = (id) => {
    sectionRefs[id]?.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    setActiveSection(id);
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await profileService.getMe();
      setProfile(res.data.data);
    } catch (err) {
      setError("Failed to load profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file");
      return;
    }
    try {
      setAvatarUploading(true);
      setError("");
      const res = await profileService.uploadAvatar(file);
      setProfile((p) => ({ ...p, profilePicture: res.data.url }));
      setSuccess("Profile picture updated");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Failed to upload image. Check your Cloudinary configuration.");
    } finally {
      setAvatarUploading(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Resume must be PDF, DOC, or DOCX");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB");
      return;
    }

    try {
      setResumeUploading(true);
      setError("");
      const res = await profileService.uploadResume(file);
      setProfile((prev) => ({ ...prev, resume: res.data.data }));
      setSuccess("Resume uploaded successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Failed to upload resume");
    } finally {
      setResumeUploading(false);
      if (resumeInputRef.current) resumeInputRef.current.value = "";
    }
  };

  const handleOpenModal = (type, data = {}) => {
    setModalType(type);
    setFormData(data);
    setError("");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType("");
    setFormData({});
    setError("");
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      setSaving(true);
      setError("");
      const map = {
        skill: profileService.deleteSkill,
        project: profileService.deleteProject,
        internship: profileService.deleteInternship,
        activity: profileService.deleteActivity,
        hackathon: profileService.deleteHackathon,
        publication: profileService.deletePublication,
        certification: profileService.deleteCertification,
        jobApplication: profileService.deleteJobApplication,
      };
      await map[type]?.(id);
      await fetchProfile();
      setSuccess("Deleted successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Failed to delete");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      switch (modalType) {
        case "basic":
          await profileService.updateBasic(formData);
          break;
        case "semester":
          await profileService.addSemester(formData);
          break;
        case "skill":
          await profileService.addSkill(formData);
          break;
        case "project":
          await profileService.addProject(formData);
          break;
        case "internship":
          await profileService.addInternship(formData);
          break;
        case "activity":
          await profileService.addActivity(formData);
          break;
        case "hackathon":
          await profileService.addHackathon(formData);
          break;
        case "publication":
          await profileService.addPublication(formData);
          break;
        case "certification":
          await profileService.addCertification(formData);
          break;
        case "preferences":
          await profileService.updateCareerPreferences(formData);
          break;
        case "jobApplication":
          formData._id
            ? await profileService.updateJobApplication(formData._id, formData)
            : await profileService.addJobApplication(formData);
          break;
        case "placementStatus":
          await profileService.updatePlacementStatus(formData);
          break;
        case "onlineProfile":
          await profileService.updateOnlineProfiles(formData);
          break;
      }
      await fetchProfile();
      handleCloseModal();
      setSuccess("Saved successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="student" menuItems={studentMenuItems} />
        <div className="dashboard-content flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading profile…</p>
          </div>
        </div>
      </div>
    );
  }

  const student = profile?.student ?? {};
  const readiness = profile?.placementReadiness ?? {};

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* ── page title ── */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">My Profile</h1>
            <p className="text-sm text-slate-400">
              Manage your academic and professional information
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Public</span>
            <button
              role="switch"
              aria-checked={!!profile?.isPublic}
              onClick={async () => {
                const next = !profile.isPublic;
                setProfile((p) => ({ ...p, isPublic: next }));
                try {
                  await profileService.updateBasic({ isPublic: next });
                } catch {
                  setProfile((p) => ({ ...p, isPublic: !next }));
                }
              }}
              className={`relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full transition-colors ${
                profile?.isPublic ? "bg-indigo-500" : "bg-gray-200"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  profile?.isPublic ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* ── alerts ── */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {success}
          </div>
        )}

        {/* ── identity card ── */}
        <div className="mb-6 flex items-center justify-between rounded-xl border border-gray-200 bg-white px-5 py-4">
          <div className="flex items-center gap-4">
            {/* Avatar with upload overlay */}
            <div className="relative shrink-0">
              <button
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarUploading}
                className="group relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-indigo-50"
                title="Change profile picture"
              >
                {profile?.profilePicture ? (
                  <img
                    src={profile.profilePicture}
                    alt="Profile"
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-indigo-600">
                    {student.firstName?.[0]}
                    {student.lastName?.[0]}
                  </span>
                )}
                {/* Upload overlay */}
                <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  {avatarUploading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <Camera className="h-4 w-4 text-white" />
                  )}
                </span>
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div>
              <p className="font-semibold text-slate-800">
                {student.firstName} {student.lastName}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="text-sm text-slate-500">{student.email}</span>
                {profile?.phoneNumber && (
                  <span className="flex items-center gap-1 text-sm text-slate-500">
                    <Phone className="h-3 w-3" />
                    {profile.phoneNumber}
                  </span>
                )}
              </div>
              {profile?.bio && (
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400 line-clamp-2">
                  {profile.bio}
                </p>
              )}
              <div className="mt-1.5 flex items-center gap-3">
                {profile?.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                  >
                    <Linkedin className="h-3 w-3" /> LinkedIn
                  </a>
                )}
                {profile?.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-slate-500 hover:underline"
                  >
                    <Github className="h-3 w-3" /> GitHub
                  </a>
                )}
                {profile?.portfolioUrl && (
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-slate-500 hover:underline"
                  >
                    <Globe className="h-3 w-3" /> Portfolio
                  </a>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() =>
              handleOpenModal("basic", {
                bio: profile?.bio ?? "",
                linkedinUrl: profile?.linkedinUrl ?? "",
                githubUrl: profile?.githubUrl ?? "",
                portfolioUrl: profile?.portfolioUrl ?? "",
                phoneNumber: profile?.phoneNumber ?? "",
                alternateEmail: profile?.alternateEmail ?? "",
              })
            }
            className="btn btn-secondary"
          >
            <Edit2 className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        {/* ── two-column: left nav + sections ── */}
        <div className="flex gap-6">
          {/* Left sticky nav */}
          <aside className="hidden lg:block w-44 shrink-0">
            <nav className="sticky top-6 space-y-0.5 rounded-xl border border-gray-200 bg-white p-2">
              {SECTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                    activeSection === id
                      ? "bg-indigo-50 font-medium text-indigo-700"
                      : "text-slate-500 hover:bg-gray-50 hover:text-slate-700"
                  }`}
                >
                  <span>{label}</span>
                  {activeSection === id && (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* ── scrollable sections ── */}
          <main className="min-w-0 flex-1 space-y-6 pb-20">
            {/* ─────────── Overview ─────────── */}
            <SectionCard
              id="overview"
              sectionRef={overviewRef}
              title="Placement Readiness"
              description="AI-computed score based on your academic and professional profile"
            >
              {/* Score + bars */}
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-slate-800">
                      {readiness.overallScore ?? 0}
                    </span>
                    <span className="text-sm text-slate-400">/ 100</span>
                  </div>
                  <p className="mb-4 text-sm text-slate-500">
                    {(readiness.overallScore ?? 0) >= 80
                      ? "Excellent — well-prepared for placements"
                      : (readiness.overallScore ?? 0) >= 60
                        ? "Good — continue building your portfolio"
                        : (readiness.overallScore ?? 0) >= 40
                          ? "Average — focus on the recommendations below"
                          : "Needs attention — start adding your records"}
                  </p>
                  <div className="space-y-3">
                    <ScoreBar
                      label="Academic"
                      value={readiness.academicScore ?? 0}
                      max={30}
                    />
                    <ScoreBar
                      label="Technical"
                      value={readiness.technicalScore ?? 0}
                      max={35}
                    />
                    <ScoreBar
                      label="Experience"
                      value={readiness.experienceScore ?? 0}
                      max={25}
                    />
                    <ScoreBar
                      label="Extra-curricular"
                      value={readiness.extracurricularScore ?? 0}
                      max={10}
                    />
                  </div>
                </div>

                {/* Quick stats */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "CGPA",
                      value: profile?.overallCGPA?.toFixed(2) ?? "—",
                    },
                    {
                      label: "Skills",
                      value: profile?.skills?.length ?? 0,
                    },
                    {
                      label: "Projects",
                      value: profile?.projects?.length ?? 0,
                    },
                    {
                      label: "Internships",
                      value: profile?.internships?.length ?? 0,
                    },
                    {
                      label: "Certifications",
                      value: profile?.certifications?.length ?? 0,
                    },
                    {
                      label: "Hackathons",
                      value: profile?.hackathons?.length ?? 0,
                    },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                    >
                      <p className="text-xl font-bold text-slate-800">
                        {value}
                      </p>
                      <p className="text-xs text-slate-400">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              {(readiness.overallScore ?? 0) < 80 && (
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Recommendations
                  </p>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {(readiness.academicScore ?? 0) < 22 && (
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        Maintain attendance above 90% and clear any backlogs to
                        improve your academic score.
                      </li>
                    )}
                    {(readiness.breakdown?.projects ?? 0) < 3 && (
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        Build at least 3 projects to demonstrate your technical
                        skills to recruiters.
                      </li>
                    )}
                    {(readiness.breakdown?.internships ?? 0) < 1 && (
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        Apply for internships to gain practical industry
                        exposure.
                      </li>
                    )}
                    {(readiness.breakdown?.certifications ?? 0) < 3 && (
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        Complete relevant online certifications to validate your
                        skills.
                      </li>
                    )}
                    {(readiness.breakdown?.hackathons ?? 0) < 1 && (
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        Participate in hackathons to strengthen extra-curricular
                        activity scores.
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </SectionCard>

            {/* ─────────── Personal Info ─────────── */}
            <SectionCard
              id="personal"
              sectionRef={personalRef}
              title="Personal Information"
              description="Contact details, bio, and social profiles"
              action={
                <button
                  onClick={() =>
                    handleOpenModal("basic", {
                      bio: profile?.bio ?? "",
                      linkedinUrl: profile?.linkedinUrl ?? "",
                      githubUrl: profile?.githubUrl ?? "",
                      portfolioUrl: profile?.portfolioUrl ?? "",
                      phoneNumber: profile?.phoneNumber ?? "",
                      alternateEmail: profile?.alternateEmail ?? "",
                    })
                  }
                  className="btn btn-secondary"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoRow
                  icon={User}
                  label="Full Name"
                  value={`${student.firstName ?? ""} ${student.lastName ?? ""}`.trim()}
                />
                <InfoRow
                  icon={Phone}
                  label="Phone"
                  value={profile?.phoneNumber}
                />
                <InfoRow
                  icon={User}
                  label="Primary Email"
                  value={student.email}
                />
                <InfoRow
                  icon={User}
                  label="Alternate Email"
                  value={profile?.alternateEmail}
                />
                <InfoRow
                  icon={Linkedin}
                  label="LinkedIn"
                  value={profile?.linkedinUrl}
                />
                <InfoRow
                  icon={Github}
                  label="GitHub"
                  value={profile?.githubUrl}
                />
                <InfoRow
                  icon={Globe}
                  label="Portfolio"
                  value={profile?.portfolioUrl}
                />
              </div>
              {profile?.bio && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="mb-1 text-xs font-medium text-slate-400">Bio</p>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {profile.bio}
                  </p>
                </div>
              )}
              {!profile?.bio &&
                !profile?.phoneNumber &&
                !profile?.linkedinUrl && (
                  <EmptySlate
                    message="No personal details added yet"
                    action={
                      <button
                        onClick={() => handleOpenModal("basic", {})}
                        className="btn btn-secondary"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Add Details
                      </button>
                    }
                  />
                )}
            </SectionCard>

            {/* ─────────── Academic History ─────────── */}
            <SectionCard
              id="academic"
              sectionRef={academicRef}
              title="Academic History"
              description="Semester-wise grades and attendance"
              action={
                <button
                  onClick={() => handleOpenModal("semester", {})}
                  className="btn btn-secondary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Semester
                </button>
              }
            >
              {/* CGPA summary */}
              <div className="mb-5 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-800">
                  {(profile?.overallCGPA ?? 0).toFixed(2)}
                </span>
                <span className="text-sm text-slate-400">Overall CGPA</span>
                <span className="ml-auto text-sm text-slate-500">
                  {profile?.totalBacklogs ?? 0} backlog
                  {(profile?.totalBacklogs ?? 0) !== 1 ? "s" : ""}
                </span>
              </div>

              {(profile?.semesters ?? []).length > 0 ? (
                <div className="space-y-4">
                  {[...(profile?.semesters ?? [])]
                    .sort((a, b) => a.semester - b.semester)
                    .map((sem) => (
                      <div
                        key={sem._id}
                        className="rounded-lg border border-gray-100"
                      >
                        {/* Semester header */}
                        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                          <div className="flex items-center gap-3">
                            <BookOpen className="h-4 w-4 text-slate-400" />
                            <span className="font-medium text-slate-700">
                              Semester {sem.semester}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="text-slate-400">
                              SGPA:{" "}
                              <span className="font-semibold text-slate-700">
                                {sem.sgpa?.toFixed(2) ?? "—"}
                              </span>
                            </span>
                            <span className="text-slate-400">
                              Attendance:{" "}
                              <span
                                className={`font-semibold ${(sem.attendance ?? 0) >= 75 ? "text-emerald-600" : "text-red-500"}`}
                              >
                                {sem.attendance ?? 0}%
                              </span>
                            </span>
                            <span className="text-slate-400">
                              Backlogs:{" "}
                              <span
                                className={`font-semibold ${(sem.backlogs ?? 0) > 0 ? "text-red-500" : "text-slate-600"}`}
                              >
                                {sem.backlogs ?? 0}
                              </span>
                            </span>
                          </div>
                        </div>
                        {/* Subjects */}
                        {sem.subjects?.length > 0 && (
                          <div className="divide-y divide-gray-50">
                            {sem.subjects.map((sub, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between px-4 py-2 text-sm"
                              >
                                <span className="text-slate-600">
                                  {sub.name}
                                </span>
                                <span className="font-medium text-slate-700">
                                  {sub.grade}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <EmptySlate
                  message="No semesters added yet"
                  action={
                    <button
                      onClick={() => handleOpenModal("semester", {})}
                      className="btn btn-secondary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Semester
                    </button>
                  }
                />
              )}
            </SectionCard>

            {/* ─────────── Skills & Certifications ─────────── */}
            <SectionCard
              id="skills"
              sectionRef={skillsRef}
              title="Skills & Certifications"
              description="Technical skills and professional certifications"
              action={
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal("skill", {})}
                    className="btn btn-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Skill
                  </button>
                  <button
                    onClick={() => handleOpenModal("certification", {})}
                    className="btn btn-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Certification
                  </button>
                </div>
              }
            >
              {/* Skills */}
              {(profile?.skills ?? []).length > 0 ? (
                <div className="mb-6">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Technical Skills
                  </p>
                  {[
                    "Programming",
                    "Framework",
                    "Database",
                    "Tool",
                    "Other",
                  ].map((cat) => {
                    const catSkills = (profile?.skills ?? []).filter(
                      (s) => s.category === cat,
                    );
                    if (!catSkills.length) return null;
                    return (
                      <div key={cat} className="mb-4">
                        <p className="mb-2 text-xs font-medium text-slate-400">
                          {cat}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {catSkills.map((sk) => (
                            <div
                              key={sk._id}
                              className="group flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-slate-600"
                            >
                              <span>{sk.name}</span>
                              <span className="text-xs text-slate-300">
                                {sk.proficiency}/5
                              </span>
                              <button
                                onClick={() => handleDelete("skill", sk._id)}
                                className="hidden group-hover:inline-flex text-slate-300 hover:text-red-400"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptySlate message="No skills added yet" />
              )}

              {/* Certifications */}
              {(profile?.certifications ?? []).length > 0 && (
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Certifications
                  </p>
                  <div className="space-y-3">
                    {(() => {
                      const { slice: certSlice, totalPages: certTotal } = paginate(profile?.certifications ?? [], certPage, 6);
                      return (
                        <>
                          {certSlice.map((cert) => (
                      <div
                        key={cert._id}
                        className="flex items-start justify-between rounded-lg border border-gray-100 p-3"
                      >
                        <div className="flex items-start gap-3">
                          <Award className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              {cert.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {cert.issuingOrganization}
                              {cert.issuedDate &&
                                ` · ${new Date(cert.issuedDate).toLocaleDateString()}`}
                            </p>
                            {cert.credentialUrl && (
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                View credential
                              </a>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            handleDelete("certification", cert._id)
                          }
                          className="text-slate-300 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                          <Pagination page={certPage} totalPages={certTotal} onPage={setCertPage} />
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}
            </SectionCard>

            {/* ─────────── Projects ─────────── */}
            <SectionCard
              id="projects"
              sectionRef={projectsRef}
              title="Projects"
              description="Personal and academic projects you have built"
              action={
                <button
                  onClick={() => handleOpenModal("project", {})}
                  className="btn btn-secondary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Project
                </button>
              }
            >
              {(profile?.projects ?? []).length > 0 ? (
                <div className="space-y-3">
                  {(() => {
                    const { slice, totalPages } = paginate(profile.projects, projPage, 5);
                    return (
                      <>
                        {slice.map((proj) => (
                    <div
                      key={proj._id}
                      className="group rounded-lg border border-gray-100 p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-slate-800">
                            {proj.title}
                          </p>
                          {proj.role && (
                            <p className="text-xs text-slate-400">
                              {proj.role}
                            </p>
                          )}
                          {proj.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                              {proj.description}
                            </p>
                          )}
                          {(proj.techStack ?? []).length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {proj.techStack.map((t, i) => (
                                <span
                                  key={i}
                                  className="rounded-full border border-gray-200 px-2 py-0.5 text-xs text-slate-500"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="mt-2 flex gap-3">
                            {proj.githubLink && (
                              <a
                                href={proj.githubLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600"
                              >
                                <Github className="h-3 w-3" />
                                Code
                              </a>
                            )}
                            {proj.liveLink && (
                              <a
                                href={proj.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Live
                              </a>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDelete("project", proj._id)}
                          className="ml-3 hidden text-slate-300 group-hover:block hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                        <Pagination page={projPage} totalPages={totalPages} onPage={setProjPage} />
                      </>
                    );
                  })()}
                </div>
              ) : (
                <EmptySlate
                  message="No projects added yet"
                  action={
                    <button
                      onClick={() => handleOpenModal("project", {})}
                      className="btn btn-secondary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Project
                    </button>
                  }
                />
              )}
            </SectionCard>

            {/* ─────────── Experience (Internships) ─────────── */}
            <SectionCard
              id="experience"
              sectionRef={experienceRef}
              title="Experience"
              description="Internships and professional experience"
              action={
                <button
                  onClick={() => handleOpenModal("internship", {})}
                  className="btn btn-secondary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Internship
                </button>
              }
            >
              {(profile?.internships ?? []).length > 0 ? (
                <div className="space-y-3">
                  {(() => {
                    const { slice, totalPages } = paginate(profile.internships, internPage, 5);
                    return (
                      <>
                        {slice.map((intern) => (
                    <div
                      key={intern._id}
                      className="group rounded-lg border border-gray-100 p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-slate-800">
                            {intern.role}
                            <span className="ml-2 text-sm font-normal text-slate-400">
                              @ {intern.company}
                            </span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                            {intern.duration && (
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {intern.duration}
                              </span>
                            )}
                            {intern.mode && <span>{intern.mode}</span>}
                            {intern.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {intern.location}
                              </span>
                            )}
                          </div>
                          {intern.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                              {intern.description}
                            </p>
                          )}
                          {(intern.techStack ?? []).length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {intern.techStack.map((t, i) => (
                                <span
                                  key={i}
                                  className="rounded-full border border-gray-200 px-2 py-0.5 text-xs text-slate-500"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete("internship", intern._id)}
                          className="ml-3 hidden text-slate-300 group-hover:block hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                        <Pagination page={internPage} totalPages={totalPages} onPage={setInternPage} />
                      </>
                    );
                  })()}
                </div>
              ) : (
                <EmptySlate
                  message="No internships added yet"
                  action={
                    <button
                      onClick={() => handleOpenModal("internship", {})}
                      className="btn btn-secondary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Internship
                    </button>
                  }
                />
              )}
            </SectionCard>

            {/* ─────────── Achievements ─────────── */}
            <SectionCard
              id="achievements"
              sectionRef={achievementsRef}
              title="Achievements"
              description="Hackathons, research publications, and activities"
              action={
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal("hackathon", {})}
                    className="btn btn-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Hackathon
                  </button>
                  <button
                    onClick={() => handleOpenModal("publication", {})}
                    className="btn btn-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Publication
                  </button>
                  <button
                    onClick={() => handleOpenModal("activity", {})}
                    className="btn btn-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Activity
                  </button>
                </div>
              }
            >
              {/* Hackathons */}
              {(profile?.hackathons ?? []).length > 0 && (
                <div className="mb-5">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Hackathons &amp; Competitions
                  </p>
                  <div className="space-y-2">
                    {(() => {
                      const { slice, totalPages } = paginate(profile.hackathons, hackPage, 5);
                      return (
                        <>
                          {slice.map((hack) => (
                      <div
                        key={hack._id}
                        className="group flex items-start justify-between rounded-lg border border-gray-100 p-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            {hack.name}
                          </p>
                          {hack.organizer && (
                            <p className="text-xs text-slate-400">
                              {hack.organizer}
                            </p>
                          )}
                          {hack.achievement && (
                            <p className="mt-1 text-xs font-medium text-amber-600">
                              {hack.achievement}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete("hackathon", hack._id)}
                          className="hidden text-slate-300 group-hover:block hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}  
                          <Pagination page={hackPage} totalPages={totalPages} onPage={setHackPage} />
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Publications */}
              {(profile?.publications ?? []).length > 0 && (
                <div className="mb-5">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Research Publications
                  </p>
                  <div className="space-y-2">
                    {(() => {
                      const { slice, totalPages } = paginate(profile.publications, pubPage, 5);
                      return (
                        <>
                          {slice.map((pub) => (
                      <div
                        key={pub._id}
                        className="group flex items-start justify-between rounded-lg border border-gray-100 p-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            {pub.title}
                          </p>
                          <p className="text-xs text-slate-400">
                            {pub.publicationType}
                            {pub.journal ? ` · ${pub.journal}` : ""}
                            {pub.conference ? ` · ${pub.conference}` : ""}
                          </p>
                          {pub.publicationLink && (
                            <a
                              href={pub.publicationLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              View
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete("publication", pub._id)}
                          className="hidden text-slate-300 group-hover:block hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}  
                          <Pagination page={pubPage} totalPages={totalPages} onPage={setPubPage} />
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Activities */}
              {(profile?.activities ?? []).length > 0 && (
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Extra-curricular Activities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(profile?.activities ?? []).map((act) => (
                      <div
                        key={act._id}
                        className="group flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5"
                      >
                        <span className="text-sm text-slate-600">
                          {act.name}
                        </span>
                        {act.achievement && (
                          <span className="text-xs text-amber-500">
                            · {act.achievement}
                          </span>
                        )}
                        <button
                          onClick={() => handleDelete("activity", act._id)}
                          className="hidden text-slate-300 group-hover:inline-flex hover:text-red-400"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!(profile?.hackathons ?? []).length &&
                !(profile?.publications ?? []).length &&
                !(profile?.activities ?? []).length && (
                  <EmptySlate message="No achievements added yet" />
                )}
            </SectionCard>

            {/* ─────────── Placements ─────────── */}
            <SectionCard
              id="placements"
              sectionRef={placementsRef}
              title="Placements & Job Applications"
              description="Track your placement status and application history"
              action={
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal("jobApplication", {})}
                    className="btn btn-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Application
                  </button>
                  <button
                    onClick={() =>
                      handleOpenModal(
                        "placementStatus",
                        profile?.currentPlacement ?? {},
                      )
                    }
                    className="btn btn-secondary"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Status
                  </button>
                </div>
              }
            >
              <div className="mb-5 rounded-lg border border-gray-100 bg-gray-50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Placement Opt-in
                    </p>
                    <p className="text-sm text-slate-600">
                      {profile?.placementOpted
                        ? "You are visible to placement officers"
                        : "Enable this to appear in placement officer student list"}
                    </p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={!!profile?.placementOpted}
                    onClick={async () => {
                      const next = !profile?.placementOpted;
                      const previous = !!profile?.placementOpted;
                      setProfile((p) => ({ ...p, placementOpted: next }));
                      try {
                        await profileService.updateCareerPreferences({
                          ...(profile?.careerPreferences || {}),
                          placementOpted: next,
                        });
                      } catch {
                        setProfile((p) => ({ ...p, placementOpted: previous }));
                        setError("Failed to update placement opt-in");
                      }
                    }}
                    className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors ${
                      profile?.placementOpted ? "bg-indigo-500" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        profile?.placementOpted
                          ? "translate-x-5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 border-t border-gray-200 pt-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Resume
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={resumeInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="hidden"
                      onChange={handleResumeChange}
                    />
                    <button
                      onClick={() => resumeInputRef.current?.click()}
                      disabled={resumeUploading}
                      className="btn btn-secondary"
                      type="button"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {resumeUploading ? "Uploading..." : "Upload Resume"}
                    </button>
                    {profile?.resume?.url && (
                      <a
                        href={profile.resume.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Resume
                      </a>
                    )}
                  </div>
                  {profile?.resume?.fileName && (
                    <p className="mt-2 text-xs text-slate-500">
                      Latest: {profile.resume.fileName}
                    </p>
                  )}
                </div>
              </div>

              {/* Placed banner */}
              {profile?.currentPlacement?.isPlaced && (
                <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                      Currently Placed
                    </span>
                  </div>
                  <p className="font-semibold text-slate-800">
                    {profile.currentPlacement.companyName}
                  </p>
                  <p className="text-sm text-slate-500">
                    {profile.currentPlacement.designation}
                    {profile.currentPlacement.ctc
                      ? ` · ${profile.currentPlacement.ctc}`
                      : ""}
                  </p>
                </div>
              )}

              {/* Quick stats */}
              <div className="mb-5 grid grid-cols-3 gap-3">
                {[
                  {
                    label: "Total Applications",
                    value: (profile?.jobApplications ?? []).length,
                  },
                  {
                    label: "Interviews",
                    value: (profile?.jobApplications ?? []).filter((a) =>
                      [
                        "Interview Scheduled",
                        "Technical Round",
                        "HR Round",
                        "Final Round",
                      ].includes(a.applicationStatus),
                    ).length,
                  },
                  {
                    label: "Offers",
                    value: (profile?.jobApplications ?? []).filter((a) =>
                      ["Offer Received", "Offer Accepted"].includes(
                        a.applicationStatus,
                      ),
                    ).length,
                  },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-gray-100 bg-gray-50 p-3 text-center"
                  >
                    <p className="text-xl font-bold text-slate-800">{value}</p>
                    <p className="text-xs text-slate-400">{label}</p>
                  </div>
                ))}
              </div>

              {/* Applications list */}
              {(profile?.jobApplications ?? []).length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Application History
                  </p>
                  {(() => {
                    const { slice, totalPages } = paginate(profile.jobApplications, appPage, 5);
                    return (
                      <>
                        {slice.map((app) => (
                    <div
                      key={app._id}
                      className="group flex items-start justify-between rounded-lg border border-gray-100 p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-slate-800">
                            {app.companyName}
                          </p>
                          <StatusBadge status={app.applicationStatus} />
                        </div>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {app.jobTitle}
                          {app.jobType ? ` · ${app.jobType}` : ""}
                          {app.location ? ` · ${app.location}` : ""}
                          {app.salary ? ` · ${app.salary}` : ""}
                        </p>
                        {app.appliedDate && (
                          <p className="mt-1 text-xs text-slate-400">
                            Applied{" "}
                            {new Date(app.appliedDate).toLocaleDateString()}
                          </p>
                        )}
                        {app.offerDetails?.offered && (
                          <p className="mt-1 text-xs font-medium text-emerald-600">
                            Offer: {app.offerDetails.ctc}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete("jobApplication", app._id)}
                        className="hidden text-slate-300 group-hover:block hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                        <Pagination page={appPage} totalPages={totalPages} onPage={setAppPage} />
                      </>
                    );
                  })()}
                </div>
              ) : (
                <EmptySlate message="No applications added yet" />
              )}
            </SectionCard>

            {/* ─────────── Career Preferences ─────────── */}
            <SectionCard
              id="preferences"
              sectionRef={preferencesRef}
              title="Career Preferences"
              description="Target roles, locations, and salary expectations"
              action={
                <button
                  onClick={() =>
                    handleOpenModal("preferences", {
                      ...(profile?.careerPreferences ?? {}),
                      placementOpted: !!profile?.placementOpted,
                    })
                  }
                  className="btn btn-secondary"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
              }
            >
              {profile?.careerPreferences ? (
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Target Roles
                    </p>
                    {(profile.careerPreferences.targetRoles ?? []).length >
                    0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {profile.careerPreferences.targetRoles.map((r, i) => (
                          <span
                            key={i}
                            className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-slate-600"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">Not specified</p>
                    )}
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Preferred Locations
                    </p>
                    {(profile.careerPreferences.preferredLocations ?? [])
                      .length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {profile.careerPreferences.preferredLocations.map(
                          (l, i) => (
                            <span
                              key={i}
                              className="flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-slate-600"
                            >
                              <MapPin className="h-3 w-3" />
                              {l}
                            </span>
                          ),
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">Not specified</p>
                    )}
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Expected Salary
                    </p>
                    <p className="text-sm text-slate-700">
                      {profile.careerPreferences.expectedSalary ||
                        "Not specified"}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Willing to Relocate
                    </p>
                    <p className="text-sm text-slate-700">
                      {profile.careerPreferences.willingToRelocate
                        ? "Yes"
                        : "No"}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Placement Opted
                    </p>
                    <p className="text-sm text-slate-700">
                      {profile?.placementOpted ? "Yes" : "No"}
                    </p>
                  </div>
                </div>
              ) : (
                <EmptySlate message="No career preferences set yet" />
              )}
            </SectionCard>

            {/* ─────────── Online Profiles ─────────── */}
            <SectionCard
              id="online"
              sectionRef={onlineRef}
              title="Online Profiles"
              description="Coding platforms and professional profile links"
              action={
                <button
                  onClick={() =>
                    handleOpenModal("onlineProfile", {
                      platform:
                        ONLINE_PLATFORMS.find(
                          (p) => !(profile?.onlineProfiles ?? {})[p.key],
                        )?.key ?? ONLINE_PLATFORMS[0].key,
                      url: "",
                    })
                  }
                  className="btn btn-secondary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Profile
                </button>
              }
            >
              {Object.keys(profile?.onlineProfiles ?? {}).length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {ONLINE_PLATFORMS.filter(
                    (p) => (profile?.onlineProfiles ?? {})[p.key],
                  ).map((p) => (
                    <div
                      key={p.key}
                      className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {p.label}
                        </p>
                        <a
                          href={profile.onlineProfiles[p.key]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-indigo-600 hover:underline truncate max-w-[200px]"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {profile.onlineProfiles[p.key].replace(
                              /^https?:\/\//,
                              "",
                            )}
                          </span>
                        </a>
                      </div>
                      <div className="flex items-center gap-1 ml-2 shrink-0">
                        <button
                          onClick={() =>
                            handleOpenModal("onlineProfile", {
                              platform: p.key,
                              url: profile.onlineProfiles[p.key],
                            })
                          }
                          className="rounded p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm("Remove this profile link?"))
                              return;
                            try {
                              setSaving(true);
                              await profileService.updateOnlineProfiles({
                                platform: p.key,
                                url: "",
                              });
                              await fetchProfile();
                              setSuccess("Removed");
                              setTimeout(() => setSuccess(""), 3000);
                            } catch {
                              setError("Failed to remove");
                            } finally {
                              setSaving(false);
                            }
                          }}
                          className="rounded p-1 text-slate-300 hover:text-red-400 hover:bg-red-50"
                          title="Remove"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptySlate
                  message="No online profiles added yet"
                  action={
                    <button
                      onClick={() =>
                        handleOpenModal("onlineProfile", {
                          platform: ONLINE_PLATFORMS[0].key,
                          url: "",
                        })
                      }
                      className="btn btn-secondary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Profile
                    </button>
                  }
                />
              )}
            </SectionCard>
          </main>
        </div>
      </div>

      {/* ─── Modal ─── */}
      {showModal && (
        <ProfileModal
          type={modalType}
          data={formData}
          setData={setFormData}
          onSubmit={handleSubmitForm}
          onClose={handleCloseModal}
          saving={saving}
          error={error}
        />
      )}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

const MODAL_TITLES = {
  basic: "Edit Personal Info",
  semester: "Add Semester",
  skill: "Add Skill",
  project: "Add Project",
  internship: "Add Internship",
  activity: "Add Activity",
  hackathon: "Add Hackathon",
  publication: "Add Publication",
  certification: "Add Certification",
  preferences: "Update Career Preferences",
  jobApplication: "Job Application",
  placementStatus: "Update Placement Status",
  onlineProfile: "Online Profile",
};

function ProfileModal({
  type,
  data,
  setData,
  onSubmit,
  onClose,
  saving,
  error,
}) {
  const set = (field, val) => setData((d) => ({ ...d, [field]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h3 className="text-sm font-semibold text-slate-800">
            {MODAL_TITLES[type] ?? "Edit"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[75vh] overflow-y-auto p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {/* ── Basic Info ── */}
            {type === "basic" && (
              <>
                <FormField label="Bio">
                  <textarea
                    rows={3}
                    value={data.bio ?? ""}
                    onChange={(e) => set("bio", e.target.value)}
                    className={inputCls}
                    placeholder="A brief description about yourself"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Phone Number">
                    <input
                      type="tel"
                      value={data.phoneNumber ?? ""}
                      onChange={(e) => set("phoneNumber", e.target.value)}
                      className={inputCls}
                      placeholder="+91 9876543210"
                    />
                  </FormField>
                  <FormField label="Alternate Email">
                    <input
                      type="email"
                      value={data.alternateEmail ?? ""}
                      onChange={(e) => set("alternateEmail", e.target.value)}
                      className={inputCls}
                    />
                  </FormField>
                </div>
                <FormField label="LinkedIn URL">
                  <input
                    type="url"
                    value={data.linkedinUrl ?? ""}
                    onChange={(e) => set("linkedinUrl", e.target.value)}
                    className={inputCls}
                    placeholder="https://linkedin.com/in/username"
                  />
                </FormField>
                <FormField label="GitHub URL">
                  <input
                    type="url"
                    value={data.githubUrl ?? ""}
                    onChange={(e) => set("githubUrl", e.target.value)}
                    className={inputCls}
                    placeholder="https://github.com/username"
                  />
                </FormField>
                <FormField label="Portfolio URL">
                  <input
                    type="url"
                    value={data.portfolioUrl ?? ""}
                    onChange={(e) => set("portfolioUrl", e.target.value)}
                    className={inputCls}
                    placeholder="https://yourportfolio.com"
                  />
                </FormField>
              </>
            )}

            {/* ── Semester ── */}
            {type === "semester" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Semester Number" required>
                    <input
                      type="number"
                      required
                      min={1}
                      max={12}
                      value={data.semester ?? ""}
                      onChange={(e) => set("semester", +e.target.value)}
                      className={inputCls}
                    />
                  </FormField>
                  <FormField label="SGPA" required>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min={0}
                      max={10}
                      value={data.sgpa ?? ""}
                      onChange={(e) => set("sgpa", +e.target.value)}
                      className={inputCls}
                      placeholder="8.50"
                    />
                  </FormField>
                  <FormField label="Attendance (%)">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={data.attendance ?? ""}
                      onChange={(e) => set("attendance", +e.target.value)}
                      className={inputCls}
                      placeholder="85"
                    />
                  </FormField>
                  <FormField label="Backlogs">
                    <input
                      type="number"
                      min={0}
                      value={data.backlogs ?? ""}
                      onChange={(e) => set("backlogs", +e.target.value)}
                      className={inputCls}
                      placeholder="0"
                    />
                  </FormField>
                </div>
              </>
            )}

            {/* ── Skill ── */}
            {type === "skill" && (
              <>
                <FormField label="Skill Name" required>
                  <input
                    type="text"
                    required
                    value={data.name ?? ""}
                    onChange={(e) => set("name", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., React, Python, MySQL"
                  />
                </FormField>
                <FormField label="Category" required>
                  <select
                    required
                    value={data.category ?? "Programming"}
                    onChange={(e) => set("category", e.target.value)}
                    className={inputCls}
                  >
                    {[
                      "Programming",
                      "Framework",
                      "Database",
                      "Tool",
                      "Other",
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label={`Proficiency: ${data.proficiency ?? 3}/5`}>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={data.proficiency ?? 3}
                    onChange={(e) => set("proficiency", +e.target.value)}
                    className="w-full accent-indigo-500"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Beginner</span>
                    <span>Expert</span>
                  </div>
                </FormField>
              </>
            )}

            {/* ── Project ── */}
            {type === "project" && (
              <>
                <FormField label="Project Title" required>
                  <input
                    type="text"
                    required
                    value={data.title ?? ""}
                    onChange={(e) => set("title", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., E-commerce Platform"
                  />
                </FormField>
                <FormField label="Your Role">
                  <input
                    type="text"
                    value={data.role ?? ""}
                    onChange={(e) => set("role", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., Full Stack Developer"
                  />
                </FormField>
                <FormField label="Description">
                  <textarea
                    rows={3}
                    value={data.description ?? ""}
                    onChange={(e) => set("description", e.target.value)}
                    className={inputCls}
                    placeholder="Briefly describe the project..."
                  />
                </FormField>
                <FormField label="Tech Stack (comma separated)">
                  <input
                    type="text"
                    value={
                      Array.isArray(data.techStack)
                        ? data.techStack.join(", ")
                        : (data.techStack ?? "")
                    }
                    onChange={(e) =>
                      set(
                        "techStack",
                        e.target.value.split(",").map((s) => s.trim()),
                      )
                    }
                    className={inputCls}
                    placeholder="React, Node.js, MongoDB"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="GitHub URL">
                    <input
                      type="url"
                      value={data.githubLink ?? ""}
                      onChange={(e) => set("githubLink", e.target.value)}
                      className={inputCls}
                      placeholder="https://github.com/..."
                    />
                  </FormField>
                  <FormField label="Live URL">
                    <input
                      type="url"
                      value={data.liveLink ?? ""}
                      onChange={(e) => set("liveLink", e.target.value)}
                      className={inputCls}
                      placeholder="https://..."
                    />
                  </FormField>
                </div>
              </>
            )}

            {/* ── Internship ── */}
            {type === "internship" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Role / Position" required>
                    <input
                      type="text"
                      required
                      value={data.role ?? ""}
                      onChange={(e) => set("role", e.target.value)}
                      className={inputCls}
                      placeholder="e.g., SDE Intern"
                    />
                  </FormField>
                  <FormField label="Company" required>
                    <input
                      type="text"
                      required
                      value={data.company ?? ""}
                      onChange={(e) => set("company", e.target.value)}
                      className={inputCls}
                      placeholder="e.g., Infosys"
                    />
                  </FormField>
                  <FormField label="Duration">
                    <input
                      type="text"
                      value={data.duration ?? ""}
                      onChange={(e) => set("duration", e.target.value)}
                      className={inputCls}
                      placeholder="3 months / May–Aug 2024"
                    />
                  </FormField>
                  <FormField label="Mode">
                    <select
                      value={data.mode ?? "On-site"}
                      onChange={(e) => set("mode", e.target.value)}
                      className={inputCls}
                    >
                      {["On-site", "Remote", "Hybrid"].map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="Location">
                    <input
                      type="text"
                      value={data.location ?? ""}
                      onChange={(e) => set("location", e.target.value)}
                      className={inputCls}
                      placeholder="Bangalore"
                    />
                  </FormField>
                </div>
                <FormField label="Description">
                  <textarea
                    rows={3}
                    value={data.description ?? ""}
                    onChange={(e) => set("description", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
                <FormField label="Tech Stack (comma separated)">
                  <input
                    type="text"
                    value={
                      Array.isArray(data.techStack)
                        ? data.techStack.join(", ")
                        : (data.techStack ?? "")
                    }
                    onChange={(e) =>
                      set(
                        "techStack",
                        e.target.value.split(",").map((s) => s.trim()),
                      )
                    }
                    className={inputCls}
                  />
                </FormField>
                <FormField label="Certificate URL">
                  <input
                    type="url"
                    value={data.certificateLink ?? ""}
                    onChange={(e) => set("certificateLink", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
              </>
            )}

            {/* ── Certification ── */}
            {type === "certification" && (
              <>
                <FormField label="Certification Name" required>
                  <input
                    type="text"
                    required
                    value={data.name ?? ""}
                    onChange={(e) => set("name", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., AWS Certified Developer"
                  />
                </FormField>
                <FormField label="Issuing Organization" required>
                  <input
                    type="text"
                    required
                    value={data.issuingOrganization ?? ""}
                    onChange={(e) => set("issuingOrganization", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., Amazon Web Services"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Issue Date">
                    <input
                      type="date"
                      value={
                        data.issuedDate
                          ? new Date(data.issuedDate)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      onChange={(e) => set("issuedDate", e.target.value)}
                      className={inputCls}
                    />
                  </FormField>
                  <FormField label="Expiry Date">
                    <input
                      type="date"
                      value={
                        data.expiryDate
                          ? new Date(data.expiryDate)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      onChange={(e) => set("expiryDate", e.target.value)}
                      className={inputCls}
                    />
                  </FormField>
                </div>
                <FormField label="Credential URL">
                  <input
                    type="url"
                    value={data.credentialUrl ?? ""}
                    onChange={(e) => set("credentialUrl", e.target.value)}
                    className={inputCls}
                    placeholder="https://..."
                  />
                </FormField>
              </>
            )}

            {/* ── Hackathon ── */}
            {type === "hackathon" && (
              <>
                <FormField label="Hackathon / Competition Name" required>
                  <input
                    type="text"
                    required
                    value={data.name ?? ""}
                    onChange={(e) => set("name", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
                <FormField label="Organizer">
                  <input
                    type="text"
                    value={data.organizer ?? ""}
                    onChange={(e) => set("organizer", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
                <FormField label="Achievement / Rank">
                  <input
                    type="text"
                    value={data.achievement ?? ""}
                    onChange={(e) => set("achievement", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., 2nd Place, Top 10"
                  />
                </FormField>
                <FormField label="Tech Stack (comma separated)">
                  <input
                    type="text"
                    value={
                      Array.isArray(data.techStack)
                        ? data.techStack.join(", ")
                        : (data.techStack ?? "")
                    }
                    onChange={(e) =>
                      set(
                        "techStack",
                        e.target.value.split(",").map((s) => s.trim()),
                      )
                    }
                    className={inputCls}
                  />
                </FormField>
              </>
            )}

            {/* ── Publication ── */}
            {type === "publication" && (
              <>
                <FormField label="Title" required>
                  <input
                    type="text"
                    required
                    value={data.title ?? ""}
                    onChange={(e) => set("title", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Publication Type">
                    <select
                      value={data.publicationType ?? "Journal"}
                      onChange={(e) => set("publicationType", e.target.value)}
                      className={inputCls}
                    >
                      {["Journal", "Conference", "Book Chapter", "Other"].map(
                        (t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ),
                      )}
                    </select>
                  </FormField>
                  <FormField label="Journal / Conference">
                    <input
                      type="text"
                      value={data.journal ?? data.conference ?? ""}
                      onChange={(e) => set("journal", e.target.value)}
                      className={inputCls}
                    />
                  </FormField>
                </div>
                <FormField label="Publication URL">
                  <input
                    type="url"
                    value={data.publicationLink ?? ""}
                    onChange={(e) => set("publicationLink", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
              </>
            )}

            {/* ── Activity ── */}
            {type === "activity" && (
              <>
                <FormField label="Activity Name" required>
                  <input
                    type="text"
                    required
                    value={data.name ?? ""}
                    onChange={(e) => set("name", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., Student Council, NSS"
                  />
                </FormField>
                <FormField label="Category">
                  <select
                    value={data.category ?? "Sports"}
                    onChange={(e) => set("category", e.target.value)}
                    className={inputCls}
                  >
                    {[
                      "Sports",
                      "Cultural",
                      "Technical",
                      "Social",
                      "Leadership",
                      "Other",
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Achievement">
                  <input
                    type="text"
                    value={data.achievement ?? ""}
                    onChange={(e) => set("achievement", e.target.value)}
                    className={inputCls}
                    placeholder="e.g., Captain, Best Performer"
                  />
                </FormField>
              </>
            )}

            {/* ── Job Application ── */}
            {type === "jobApplication" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Company Name" required>
                    <input
                      type="text"
                      required
                      value={data.companyName ?? ""}
                      onChange={(e) => set("companyName", e.target.value)}
                      className={inputCls}
                      placeholder="e.g., Google"
                    />
                  </FormField>
                  <FormField label="Job Title" required>
                    <input
                      type="text"
                      required
                      value={data.jobTitle ?? ""}
                      onChange={(e) => set("jobTitle", e.target.value)}
                      className={inputCls}
                      placeholder="e.g., Software Engineer"
                    />
                  </FormField>
                  <FormField label="Job Type" required>
                    <select
                      required
                      value={data.jobType ?? "Full-time"}
                      onChange={(e) => set("jobType", e.target.value)}
                      className={inputCls}
                    >
                      {["Full-time", "Internship", "Part-time", "Contract"].map(
                        (t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ),
                      )}
                    </select>
                  </FormField>
                  <FormField label="Application Status">
                    <select
                      value={data.applicationStatus ?? "Applied"}
                      onChange={(e) => set("applicationStatus", e.target.value)}
                      className={inputCls}
                    >
                      {[
                        "Applied",
                        "Under Review",
                        "Shortlisted",
                        "Interview Scheduled",
                        "Technical Round",
                        "HR Round",
                        "Final Round",
                        "Offer Received",
                        "Offer Accepted",
                        "Offer Rejected",
                        "Rejected",
                        "Withdrawn",
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="Location">
                    <input
                      type="text"
                      value={data.location ?? ""}
                      onChange={(e) => set("location", e.target.value)}
                      className={inputCls}
                      placeholder="Bangalore / Remote"
                    />
                  </FormField>
                  <FormField label="Salary / Package">
                    <input
                      type="text"
                      value={data.salary ?? ""}
                      onChange={(e) => set("salary", e.target.value)}
                      className={inputCls}
                      placeholder="12 LPA"
                    />
                  </FormField>
                </div>
                <FormField label="Notes">
                  <textarea
                    rows={3}
                    value={data.notes ?? ""}
                    onChange={(e) => set("notes", e.target.value)}
                    className={inputCls}
                  />
                </FormField>
              </>
            )}

            {/* ── Placement Status ── */}
            {type === "placementStatus" && (
              <>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={data.isPlaced ?? false}
                    onChange={(e) => set("isPlaced", e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-500"
                  />
                  Currently placed / accepted an offer
                </label>
                {data.isPlaced && (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Company Name" required>
                        <input
                          type="text"
                          required
                          value={data.companyName ?? ""}
                          onChange={(e) => set("companyName", e.target.value)}
                          className={inputCls}
                        />
                      </FormField>
                      <FormField label="Designation" required>
                        <input
                          type="text"
                          required
                          value={data.designation ?? ""}
                          onChange={(e) => set("designation", e.target.value)}
                          className={inputCls}
                        />
                      </FormField>
                      <FormField label="CTC / Package">
                        <input
                          type="text"
                          value={data.ctc ?? ""}
                          onChange={(e) => set("ctc", e.target.value)}
                          className={inputCls}
                          placeholder="12 LPA"
                        />
                      </FormField>
                      <FormField label="Job Type">
                        <select
                          value={data.jobType ?? "Full-time"}
                          onChange={(e) => set("jobType", e.target.value)}
                          className={inputCls}
                        >
                          {[
                            "Full-time",
                            "Internship",
                            "Part-time",
                            "Contract",
                          ].map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </FormField>
                      <FormField label="Location">
                        <input
                          type="text"
                          value={data.location ?? ""}
                          onChange={(e) => set("location", e.target.value)}
                          className={inputCls}
                        />
                      </FormField>
                      <FormField label="Employment Mode">
                        <select
                          value={data.employmentMode ?? "On-site"}
                          onChange={(e) =>
                            set("employmentMode", e.target.value)
                          }
                          className={inputCls}
                        >
                          {["On-site", "Remote", "Hybrid"].map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </FormField>
                      <FormField label="Joining Date">
                        <input
                          type="date"
                          value={
                            data.joiningDate
                              ? new Date(data.joiningDate)
                                  .toISOString()
                                  .split("T")[0]
                              : ""
                          }
                          onChange={(e) => set("joiningDate", e.target.value)}
                          className={inputCls}
                        />
                      </FormField>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ── Online Profile ── */}
            {type === "onlineProfile" && (
              <>
                <FormField label="Platform" required>
                  <select
                    required
                    value={data.platform ?? ""}
                    onChange={(e) => set("platform", e.target.value)}
                    className={inputCls}
                  >
                    {ONLINE_PLATFORMS.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Profile URL" required>
                  <input
                    type="url"
                    required
                    value={data.url ?? ""}
                    onChange={(e) => set("url", e.target.value)}
                    className={inputCls}
                    placeholder="https://"
                    autoFocus
                  />
                </FormField>
              </>
            )}

            {/* ── Career Preferences ── */}
            {type === "preferences" && (
              <>
                <FormField label="Target Roles (comma separated)">
                  <input
                    type="text"
                    value={
                      Array.isArray(data.targetRoles)
                        ? data.targetRoles.join(", ")
                        : (data.targetRoles ?? "")
                    }
                    onChange={(e) =>
                      set(
                        "targetRoles",
                        e.target.value.split(",").map((s) => s.trim()),
                      )
                    }
                    className={inputCls}
                    placeholder="Software Engineer, Backend Developer"
                  />
                </FormField>
                <FormField label="Preferred Locations (comma separated)">
                  <input
                    type="text"
                    value={
                      Array.isArray(data.preferredLocations)
                        ? data.preferredLocations.join(", ")
                        : (data.preferredLocations ?? "")
                    }
                    onChange={(e) =>
                      set(
                        "preferredLocations",
                        e.target.value.split(",").map((s) => s.trim()),
                      )
                    }
                    className={inputCls}
                    placeholder="Bangalore, Hyderabad, Remote"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Expected Salary">
                    <input
                      type="text"
                      value={data.expectedSalary ?? ""}
                      onChange={(e) => set("expectedSalary", e.target.value)}
                      className={inputCls}
                      placeholder="8–12 LPA"
                    />
                  </FormField>
                  <FormField label="Willing to Relocate">
                    <select
                      value={data.willingToRelocate ? "yes" : "no"}
                      onChange={(e) =>
                        set("willingToRelocate", e.target.value === "yes")
                      }
                      className={inputCls}
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </FormField>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={!!data.placementOpted}
                    onChange={(e) => set("placementOpted", e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-500"
                  />
                  Opt in for placement opportunities
                </label>
              </>
            )}

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary flex-1"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
