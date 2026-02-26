import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  User,
  GraduationCap,
  BookOpen,
  Code,
  Briefcase,
  FolderGit2,
  Trophy,
  Award,
  FileText,
  Target,
  Linkedin,
  Github,
  Globe,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  Plus,
  X,
  Edit2,
  Save,
  Calendar,
  ExternalLink,
  Trash2,
  AlertCircle,
  CheckCircle2,
  BarChart3,
  PieChart,
  Map,
  Lightbulb,
} from "lucide-react";
import { profileService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [editMode, setEditMode] = useState(false);

  // Form data
  const [formData, setFormData] = useState({});

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "academic", label: "Academic", icon: GraduationCap },
    { id: "skills", label: "Skills & Certifications", icon: Award },
    { id: "experience", label: "Projects & Internships", icon: Briefcase },
    { id: "achievements", label: "Achievements", icon: Trophy },
    { id: "placements", label: "Placements & Jobs", icon: Briefcase },
    { id: "preferences", label: "Career Preferences", icon: Target },
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileService.getMe();
      setProfile(response.data.data);
    } catch (err) {
      setError("Failed to load profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, data = {}) => {
    setModalType(type);
    setFormData(data);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType("");
    setFormData({});
    setError("");
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      setSaving(true);
      setError("");

      switch (type) {
        case "skill":
          await profileService.deleteSkill(id);
          break;
        case "project":
          await profileService.deleteProject(id);
          break;
        case "internship":
          await profileService.deleteInternship(id);
          break;
        case "activity":
          await profileService.deleteActivity(id);
          break;
        case "hackathon":
          await profileService.deleteHackathon(id);
          break;
        case "publication":
          await profileService.deletePublication(id);
          break;
        case "certification":
          await profileService.deleteCertification(id);
          break;
        case "jobApplication":
          await profileService.deleteJobApplication(id);
          break;
      }

      await fetchProfile();
      setSuccess("Item deleted successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to delete item");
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
          if (formData._id) {
            await profileService.updateJobApplication(formData._id, formData);
          } else {
            await profileService.addJobApplication(formData);
          }
          break;
        case "placementStatus":
          await profileService.updatePlacementStatus(formData);
          break;
      }

      await fetchProfile();
      handleCloseModal();
      setSuccess("Profile updated successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return "from-green-500 to-emerald-500";
    if (score >= 60) return "from-blue-500 to-cyan-500";
    if (score >= 40) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Header with Gradient Background */}
        <div className="relative mb-8 -mx-8 -mt-8 px-8 pt-8 pb-24 bg-gradient-to-br from-blue-600 via-purple-600 to-fuchsia-600 overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  My Profile
                </h1>
                <p className="text-blue-100">
                  Manage your academic and professional journey
                </p>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/30">
                <span className="text-sm font-medium text-white">
                  Public Profile
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile?.isPublic || false}
                    onChange={async () => {
                      const newStatus = !profile.isPublic;
                      setProfile((prev) => ({ ...prev, isPublic: newStatus }));
                      try {
                        await profileService.updateBasic({
                          isPublic: newStatus,
                        });
                        setSuccess(
                          `Profile is now ${newStatus ? "Public" : "Private"}`,
                        );
                        setTimeout(() => setSuccess(""), 3000);
                      } catch (err) {
                        setProfile((prev) => ({
                          ...prev,
                          isPublic: !newStatus,
                        }));
                        setError("Failed to update visibility");
                      }
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-white/30 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-white/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white/40"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-green-800 font-medium">{success}</p>
          </div>
        )}

        {/* Profile Header Card */}
        <div className="relative -mt-16 mb-8">
          <div className="card">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold shadow-xl">
                    {profile?.student?.firstName?.[0]}
                    {profile?.student?.lastName?.[0]}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white"></div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-1">
                    {profile?.student?.firstName} {profile?.student?.lastName}
                  </h2>
                  <p className="text-gray-600 mb-3">
                    {profile?.student?.email}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {profile?.linkedinUrl && (
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors text-sm font-medium"
                      >
                        <Linkedin className="w-4 h-4" />
                        LinkedIn
                      </a>
                    )}
                    {profile?.githubUrl && (
                      <a
                        href={profile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-sm font-medium"
                      >
                        <Github className="w-4 h-4" />
                        GitHub
                      </a>
                    )}
                    {profile?.portfolioUrl && (
                      <a
                        href={profile.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors text-sm font-medium"
                      >
                        <Globe className="w-4 h-4" />
                        Portfolio
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() =>
                  handleOpenModal("basic", {
                    bio: profile?.bio || "",
                    linkedinUrl: profile?.linkedinUrl || "",
                    githubUrl: profile?.githubUrl || "",
                    portfolioUrl: profile?.portfolioUrl || "",
                    phoneNumber: profile?.phoneNumber || "",
                    alternateEmail: profile?.alternateEmail || "",
                  })
                }
                className="btn btn-primary shrink-0"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
            </div>
            {profile?.bio && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {profile?.overallCGPA?.toFixed(2) || "N/A"}
                </p>
                <p className="text-xs text-gray-600">CGPA</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {profile?.skills?.length || 0}
                </p>
                <p className="text-xs text-gray-600">Skills</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                <FolderGit2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {profile?.projects?.length || 0}
                </p>
                <p className="text-xs text-gray-600">Projects</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {profile?.readinessScore?.overallScore || 0}%
                </p>
                <p className="text-xs text-gray-600">Readiness</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8 bg-white rounded-xl p-2 border border-gray-200 shadow-sm">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg whitespace-nowrap transition-all font-medium text-sm ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <OverviewTab
            profile={profile}
            getScoreColor={getScoreColor}
            getScoreBgColor={getScoreBgColor}
          />
        )}
        {activeTab === "academic" && (
          <AcademicTab
            profile={profile}
            onAdd={() => handleOpenModal("semester")}
          />
        )}
        {activeTab === "skills" && (
          <SkillsTab
            profile={profile}
            onAdd={handleOpenModal}
            onDelete={handleDelete}
          />
        )}
        {activeTab === "experience" && (
          <ExperienceTab
            profile={profile}
            onAdd={handleOpenModal}
            onDelete={handleDelete}
          />
        )}
        {activeTab === "achievements" && (
          <AchievementsTab
            profile={profile}
            onAdd={handleOpenModal}
            onDelete={handleDelete}
          />
        )}
        {activeTab === "placements" && (
          <PlacementsTab
            profile={profile}
            onAdd={handleOpenModal}
            onDelete={handleDelete}
          />
        )}
        {activeTab === "preferences" && (
          <PreferencesTab
            profile={profile}
            onAdd={() =>
              handleOpenModal("preferences", profile?.careerPreferences || {})
            }
          />
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <Modal
          type={modalType}
          data={formData}
          setData={setFormData}
          onSubmit={handleSubmitForm}
          onClose={handleCloseModal}
          saving={saving}
        />
      )}
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ profile, getScoreColor, getScoreBgColor }) {
  const readiness = profile?.placementReadiness || {};
  const overallScore = readiness.overallScore || 0;

  const categoryData = [
    {
      name: "Academic",
      value: readiness.academicScore || 0,
      max: 30,
      color: "#3b82f6",
      icon: GraduationCap,
    },
    {
      name: "Technical",
      value: readiness.technicalScore || 0,
      max: 35,
      color: "#8b5cf6",
      icon: Code,
    },
    {
      name: "Experience",
      value: readiness.experienceScore || 0,
      max: 25,
      color: "#10b981",
      icon: Briefcase,
    },
    {
      name: "Extra-curr",
      value: readiness.extracurricularScore || 0,
      max: 10,
      color: "#f59e0b",
      icon: Trophy,
    },
  ];

  const pieData = categoryData.map((cat) => ({
    name: cat.name,
    value: cat.value,
    fill: cat.color,
  }));

  return (
    <div className="space-y-6">
      {/* Placement Readiness Score */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-fuchsia-600 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-32 -mb-32"></div>

        <div className="relative z-10">
          <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30">
              <Target className="w-6 h-6 text-white" />
            </div>
            Placement Readiness Score
          </h3>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Overall Score Gauge */}
            <div className="flex flex-col items-center">
              <div className="relative w-56 h-56 mb-6">
                <svg className="transform -rotate-90 w-56 h-56">
                  <circle
                    cx="112"
                    cy="112"
                    r="100"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="16"
                    fill="none"
                  />
                  <circle
                    cx="112"
                    cy="112"
                    r="100"
                    stroke="white"
                    strokeWidth="16"
                    fill="none"
                    strokeDasharray={`${(overallScore / 100) * 628} 628`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-6xl font-bold text-white">
                    {overallScore}
                  </span>
                  <span className="text-white/80 text-sm font-medium">
                    out of 100
                  </span>
                </div>
              </div>
              <div className="text-center bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/30">
                <p className="text-xl font-bold text-white">
                  {overallScore >= 80
                    ? "🎉 Excellent!"
                    : overallScore >= 60
                      ? "👍 Good Progress"
                      : overallScore >= 40
                        ? "📈 Keep Improving"
                        : "⚠️ Needs Attention"}
                </p>
                <p className="text-sm text-white/80 mt-1">
                  Placement Readiness Level
                </p>
              </div>
            </div>

            {/* Category Breakdown */}
            <div>
              <h4 className="font-bold text-white mb-6 text-lg">
                Score Breakdown
              </h4>
              <div className="space-y-4">
                {categoryData.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <div
                      key={cat.name}
                      className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Icon className="w-5 h-5 text-white" />
                          <span className="font-semibold text-white">
                            {cat.name}
                          </span>
                        </div>
                        <span className="text-white font-bold">
                          {cat.value}/{cat.max}
                        </span>
                      </div>
                      <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-white rounded-full transition-all duration-500 shadow-lg"
                          style={{
                            width: `${(cat.value / cat.max) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-3 shadow-md">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <p className="text-3xl font-bold">
            {readiness.breakdown?.cgpa?.toFixed(2) || "-"}
          </p>
          <p className="text-sm text-gray-600 mt-1">Current CGPA</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-3 shadow-md">
            <Code className="w-6 h-6 text-white" />
          </div>
          <p className="text-3xl font-bold">
            {readiness.breakdown?.projects || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">Projects</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-3 shadow-md">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <p className="text-3xl font-bold">
            {readiness.breakdown?.internships || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">Internships</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-3 shadow-md">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <p className="text-3xl font-bold">
            {readiness.breakdown?.hackathons || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">Hackathons</p>
        </div>
      </div>

      {/* Recommendations */}
      {overallScore < 80 && (
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-md">
              <Lightbulb className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="text-xl font-bold">Recommendations to Improve</h4>
              <p className="text-sm text-gray-600">
                Personalized suggestions for your profile
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {overallScore < 80 && readiness.academicScore < 25 && (
              <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0 mt-1">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-blue-900 mb-1">
                      Improve Academic Performance
                    </p>
                    <p className="text-sm text-blue-700">
                      Focus on maintaining attendance above 90% and clearing any
                      backlogs
                    </p>
                  </div>
                </div>
              </div>
            )}
            {readiness.breakdown?.projects < 3 && (
              <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center shrink-0 mt-1">
                    <Code className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-bold text-purple-900 mb-1">
                      Build More Projects
                    </p>
                    <p className="text-sm text-purple-700">
                      Add at least 3 quality projects to demonstrate your skills
                    </p>
                  </div>
                </div>
              </div>
            )}
            {readiness.breakdown?.internships < 1 && (
              <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center shrink-0 mt-1">
                    <Briefcase className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-green-900 mb-1">
                      Gain Internship Experience
                    </p>
                    <p className="text-sm text-green-700">
                      Apply for internships to get real-world industry exposure
                    </p>
                  </div>
                </div>
              </div>
            )}
            {readiness.breakdown?.certifications < 3 && (
              <div className="p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0 mt-1">
                    <Award className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-bold text-yellow-900 mb-1">
                      Earn Certifications
                    </p>
                    <p className="text-sm text-yellow-700">
                      Complete relevant online certifications to validate your
                      skills
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: "from-blue-500 to-blue-600",
    purple: "from-purple-500 to-purple-600",
    green: "from-green-500 to-green-600",
    yellow: "from-yellow-500 to-yellow-600",
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div
        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center mb-2`}
      >
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}

// Academic Tab Component
function AcademicTab({ profile, onAdd }) {
  const semesters = profile?.semesters || [];
  const cgpa = profile?.overallCGPA || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold">Academic Performance</h3>
          <p className="text-gray-600">
            Track your semester-wise grades and CGPA
          </p>
        </div>
        <button onClick={onAdd} className="btn btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          Add Semester
        </button>
      </div>

      {/* CGPA Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-purple-600 p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-blue-100 mb-2 font-medium">Overall CGPA</p>
            <p className="text-6xl font-bold text-white mb-2">
              {cgpa.toFixed(2)}
            </p>
            <div className="flex items-center gap-2">
              <div className="h-1 w-24 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full"
                  style={{ width: `${(cgpa / 10) * 100}%` }}
                ></div>
              </div>
              <span className="text-white/90 text-sm">out of 10</span>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
              <p className="text-white/90 text-sm mb-1">Total Backlogs</p>
              <p className="text-4xl font-bold text-white">
                {profile?.totalBacklogs || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Semester Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {semesters
          .sort((a, b) => a.semester - b.semester)
          .map((sem) => (
            <div
              key={sem._id}
              className="group relative bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="inline-flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-white" />
                      </div>
                      <h4 className="font-bold text-lg">
                        Semester {sem.semester}
                      </h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      {sem.subjects?.length || 0} subjects
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {sem.sgpa?.toFixed(2) || "-"}
                    </p>
                    <p className="text-xs text-gray-600">SGPA</p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Attendance</span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${sem.attendance >= 75 ? "bg-green-500" : "bg-red-500"}`}
                          style={{ width: `${sem.attendance || 0}%` }}
                        ></div>
                      </div>
                      <span className="font-semibold text-sm">
                        {sem.attendance || 0}%
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Backlogs</span>
                    <span
                      className={`font-semibold text-sm px-3 py-1 rounded-full ${
                        sem.backlogs > 0
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {sem.backlogs || 0}
                    </span>
                  </div>
                </div>

                {sem.subjects && sem.subjects.length > 0 && (
                  <div className="border-t pt-4">
                    <p className="text-xs uppercase text-gray-500 font-semibold mb-3">
                      Subject Grades
                    </p>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                      {sem.subjects.map((subj, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center text-sm p-2 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                          <span className="text-gray-700">{subj.name}</span>
                          <span className="font-semibold px-2 py-1 bg-blue-50 text-blue-700 rounded">
                            {subj.grade}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
      </div>

      {semesters.length === 0 && (
        <div className="card text-center py-16 bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h4 className="text-xl font-bold mb-2">No Academic Records Yet</h4>
          <p className="text-gray-600 mb-6">
            Start tracking your semester performance
          </p>
          <button onClick={onAdd} className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Add Your First Semester
          </button>
        </div>
      )}
    </div>
  );
}

// Skills Tab Component
function SkillsTab({ profile, onAdd, onDelete }) {
  const skills = profile?.skills || [];
  const certifications = profile?.certifications || [];

  const skillCategories = [
    { id: "Programming", icon: Code, color: "blue" },
    { id: "Framework", icon: Code, color: "purple" },
    { id: "Database", icon: Code, color: "green" },
    { id: "Tool", icon: Code, color: "orange" },
    { id: "Other", icon: Code, color: "gray" },
  ];

  const categoryColors = {
    blue: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-700",
    },
    purple: {
      bg: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-700",
    },
    green: {
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-700",
    },
    orange: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      text: "text-orange-700",
    },
    gray: {
      bg: "bg-gray-50",
      border: "border-gray-200",
      text: "text-gray-700",
    },
  };

  const groupedSkills = skillCategories.reduce((acc, cat) => {
    acc[cat.id] = skills.filter((s) => s.category === cat.id);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {/* Skills Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold">Technical Skills</h3>
            <p className="text-gray-600">Showcase your technical expertise</p>
          </div>
          <button
            onClick={() => onAdd("skill")}
            className="btn btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Skill
          </button>
        </div>

        <div className="space-y-6">
          {skillCategories.map((category) => {
            const catSkills = groupedSkills[category.id];
            if (catSkills.length === 0) return null;

            const colors = categoryColors[category.color];

            return (
              <div key={category.id}>
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className={`w-8 h-8 ${colors.bg} ${colors.border} border rounded-lg flex items-center justify-center`}
                  >
                    <category.icon className={`w-4 h-4 ${colors.text}`} />
                  </div>
                  <p className="text-sm uppercase font-bold text-gray-900">
                    {category.id}
                  </p>
                  <div className="h-px flex-1 bg-gray-200"></div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {catSkills.map((skill) => (
                    <div
                      key={skill._id}
                      className="group relative bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-xl px-4 py-3 transition-all hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-900">
                          {skill.name}
                        </span>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-full ${
                                i < skill.proficiency
                                  ? `${colors.bg.replace("50", "500")}`
                                  : "bg-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          onClick={() => onDelete("skill", skill._id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity ml-2"
                        >
                          <Trash2 className="w-4 h-4 text-red-600 hover:text-red-700" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {skills.length === 0 && (
          <div className="card text-center py-16 bg-gradient-to-br from-purple-50 to-blue-50">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Code className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-xl font-bold mb-2">No Skills Added Yet</h4>
            <p className="text-gray-600 mb-6">
              Start building your technical skillset
            </p>
            <button onClick={() => onAdd("skill")} className="btn btn-primary">
              <Plus className="w-5 h-5" />
              Add Your First Skill
            </button>
          </div>
        )}
      </div>

      {/* Certifications Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold">Certifications</h3>
            <p className="text-gray-600">Validate your expertise</p>
          </div>
          <button
            onClick={() => onAdd("certification")}
            className="btn btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Certification
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {certifications.map((cert) => (
            <div
              key={cert._id}
              className="group relative bg-white rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all duration-300 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-500 to-yellow-500 opacity-10 rounded-full -mr-12 -mt-12"></div>
              <div className="relative p-6">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center shadow-md">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <h4 className="font-bold text-lg">{cert.name}</h4>
                    </div>
                    <p className="text-sm text-gray-600 font-medium">
                      {cert.issuingOrganization}
                    </p>
                  </div>
                  <button
                    onClick={() => onDelete("certification", cert._id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
                <div className="flex items-center gap-4 mt-4">
                  {cert.issuedDate && (
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      {new Date(cert.issuedDate).toLocaleDateString()}
                    </div>
                  )}
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Credential
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {certifications.length === 0 && (
          <div className="card text-center py-16 bg-gradient-to-br from-orange-50 to-yellow-50">
            <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Award className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-xl font-bold mb-2">No Certifications Yet</h4>
            <p className="text-gray-600 mb-6">
              Add certifications to boost your profile
            </p>
            <button
              onClick={() => onAdd("certification")}
              className="btn btn-primary"
            >
              <Plus className="w-5 h-5" />
              Add Your First Certification
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Experience Tab Component
function ExperienceTab({ profile, onAdd, onDelete }) {
  const projects = profile?.projects || [];
  const internships = profile?.internships || [];

  return (
    <div className="space-y-8">
      {/* Projects Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold">Projects</h3>
            <p className="text-gray-600">Showcase your technical work</p>
          </div>
          <button
            onClick={() => onAdd("project")}
            className="btn btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Project
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="group relative bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500 to-blue-500 opacity-5 rounded-full -mr-16 -mt-16"></div>
              <div className="relative p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center shadow-md">
                        <FolderGit2 className="w-5 h-5 text-white" />
                      </div>
                      <h4 className="font-bold text-lg">{proj.title}</h4>
                    </div>
                    {proj.role && (
                      <p className="text-sm text-gray-600 font-medium">
                        {proj.role}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => onDelete("project", proj._id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>

                {proj.description && (
                  <p className="text-gray-700 text-sm mb-4 leading-relaxed">
                    {proj.description}
                  </p>
                )}

                {proj.techStack && proj.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {proj.techStack.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-3 pt-3 border-t border-gray-100">
                  {proj.githubLink && (
                    <a
                      href={proj.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Github className="w-4 h-4" />
                      Code
                    </a>
                  )}
                  {proj.liveLink && (
                    <a
                      href={proj.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors text-sm font-medium"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="card text-center py-16 bg-gradient-to-br from-purple-50 to-blue-50">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <FolderGit2 className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-xl font-bold mb-2">No Projects Yet</h4>
            <p className="text-gray-600 mb-6">
              Build projects to demonstrate your skills
            </p>
            <button
              onClick={() => onAdd("project")}
              className="btn btn-primary"
            >
              <Plus className="w-5 h-5" />
              Add Your First Project
            </button>
          </div>
        )}
      </div>

      {/* Internships Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold">Internships</h3>
            <p className="text-gray-600">Your professional experience</p>
          </div>
          <button
            onClick={() => onAdd("internship")}
            className="btn btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Internship
          </button>
        </div>

        <div className="space-y-6">
          {internships.map((intern) => (
            <div
              key={intern._id}
              className="group relative bg-white rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500 to-teal-500 opacity-5 rounded-full -mr-16 -mt-16"></div>
              <div className="relative p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg flex items-center justify-center shadow-md">
                        <Briefcase className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">{intern.role}</h4>
                        <p className="text-gray-700 font-medium">
                          {intern.company}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mt-2">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {intern.duration}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 rounded">
                        {intern.mode}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {intern.location}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete("internship", intern._id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>

                {intern.description && (
                  <p className="text-gray-700 text-sm mb-4 leading-relaxed">
                    {intern.description}
                  </p>
                )}

                {intern.techStack && intern.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {intern.techStack.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {intern.certificateLink && (
                  <div className="pt-3 border-t border-gray-100">
                    <a
                      href={intern.certificateLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Award className="w-4 h-4" />
                      View Certificate
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {internships.length === 0 && (
          <div className="card text-center py-16 bg-gradient-to-br from-green-50 to-teal-50">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Briefcase className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-xl font-bold mb-2">No Internships Yet</h4>
            <p className="text-gray-600 mb-6">
              Gain practical experience through internships
            </p>
            <button
              onClick={() => onAdd("internship")}
              className="btn btn-primary"
            >
              <Plus className="w-5 h-5" />
              Add Your First Internship
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Achievements Tab Component
function AchievementsTab({ profile, onAdd, onDelete }) {
  const hackathons = profile?.hackathons || [];
  const publications = profile?.publications || [];
  const activities = profile?.activities || [];

  return (
    <div className="space-y-6">
      {/* Hackathons */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Hackathons & Competitions</h3>
          <button
            onClick={() => onAdd("hackathon")}
            className="btn btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Hackathon
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {hackathons.map((hack) => (
            <div key={hack._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-bold">{hack.name}</h4>
                  {hack.organizer && (
                    <p className="text-sm text-gray-600">{hack.organizer}</p>
                  )}
                </div>
                <button
                  onClick={() => onDelete("hackathon", hack._id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {hack.achievement && (
                <p className="text-sm font-medium text-yellow-600 mb-2">
                  🏆 {hack.achievement}
                </p>
              )}
              {hack.techStack && hack.techStack.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {hack.techStack.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {hackathons.length === 0 && (
          <div className="card text-center py-8">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No hackathons added yet</p>
          </div>
        )}
      </div>

      {/* Publications */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Research Publications</h3>
          <button
            onClick={() => onAdd("publication")}
            className="btn btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Publication
          </button>
        </div>

        <div className="space-y-4">
          {publications.map((pub) => (
            <div key={pub._id} className="card">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold">{pub.title}</h4>
                  <p className="text-sm text-gray-600">
                    {pub.publicationType} • {pub.journal || pub.conference}
                  </p>
                </div>
                <button
                  onClick={() => onDelete("publication", pub._id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {pub.publicationLink && (
                <a
                  href={pub.publicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Publication
                </a>
              )}
            </div>
          ))}
        </div>

        {publications.length === 0 && (
          <div className="card text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No publications added yet</p>
          </div>
        )}
      </div>

      {/* Activities */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Extra-Curricular Activities</h3>
          <button onClick={() => onAdd("activity")} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Activity
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {activities.map((act) => (
            <div key={act._id} className="card">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{act.name}</h4>
                  <p className="text-xs text-gray-600">{act.category}</p>
                </div>
                <button
                  onClick={() => onDelete("activity", act._id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              {act.achievement && (
                <p className="text-xs text-green-700">{act.achievement}</p>
              )}
            </div>
          ))}
        </div>

        {activities.length === 0 && (
          <div className="card text-center py-8">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No activities added yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Placements Tab Component
function PlacementsTab({ profile, onAdd, onDelete }) {
  const applications = profile?.jobApplications || [];
  const currentPlacement = profile?.currentPlacement || {};

  const getStatusColor = (status) => {
    const colors = {
      Applied: "blue",
      "Under Review": "yellow",
      Shortlisted: "green",
      "Interview Scheduled": "purple",
      "Technical Round": "indigo",
      "HR Round": "cyan",
      "Final Round": "violet",
      "Offer Received": "emerald",
      "Offer Accepted": "green",
      "Offer Rejected": "gray",
      Rejected: "red",
      Withdrawn: "gray",
    };
    return colors[status] || "gray";
  };

  const activeApplications = applications.filter(
    (app) =>
      !["Rejected", "Withdrawn", "Offer Rejected"].includes(
        app.applicationStatus,
      ),
  );
  const offerCount = applications.filter((app) =>
    ["Offer Received", "Offer Accepted"].includes(app.applicationStatus),
  ).length;
  const interviewCount = applications.filter((app) =>
    [
      "Interview Scheduled",
      "Technical Round",
      "HR Round",
      "Final Round",
    ].includes(app.applicationStatus),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Placements & Job Applications</h3>
        <div className="flex gap-2">
          <button
            onClick={() => onAdd("jobApplication", {})}
            className="btn btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
          <button
            onClick={() => onAdd("placementStatus", currentPlacement)}
            className="btn btn-secondary"
          >
            <Edit2 className="w-4 h-4" />
            Update Status
          </button>
        </div>
      </div>

      {/* Current Placement Status Card */}
      {currentPlacement?.isPlaced && (
        <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-green-700">
                    Currently Placed
                  </p>
                </div>
                <h4 className="text-xl font-bold text-gray-900">
                  {currentPlacement.companyName}
                </h4>
                <p className="text-gray-700 font-medium">
                  {currentPlacement.designation}
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {currentPlacement.location} (
                    {currentPlacement.employmentMode})
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Joined{" "}
                    {new Date(
                      currentPlacement.joiningDate,
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Package</p>
              <p className="text-2xl font-bold text-green-600">
                {currentPlacement.ctc}
              </p>
              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full mt-2 inline-block">
                {currentPlacement.jobType}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">
            {applications.length}
          </div>
          <p className="text-sm text-gray-600 mt-1">Total Applications</p>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">
            {interviewCount}
          </div>
          <p className="text-sm text-gray-600 mt-1">Interviews</p>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">{offerCount}</div>
          <p className="text-sm text-gray-600 mt-1">Offers</p>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        <h4 className="font-semibold">Application History</h4>

        {applications.length === 0 ? (
          <div className="card text-center py-8">
            <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No job applications added yet</p>
            <p className="text-sm text-gray-500 mt-2">
              Track your applications to show your placement journey to
              recruiters
            </p>
          </div>
        ) : (
          <>
            {applications.map((app) => {
              const statusColor = getStatusColor(app.applicationStatus);
              return (
                <div
                  key={app._id}
                  className="card hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-lg">{app.companyName}</h4>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium bg-${statusColor}-100 text-${statusColor}-700`}
                        >
                          {app.applicationStatus}
                        </span>
                        {app.offerDetails?.offered && (
                          <Trophy className="w-5 h-5 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-gray-700 font-medium mb-2">
                        {app.jobTitle}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {app.jobType}
                        </span>
                        {app.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {app.location}
                          </span>
                        )}
                        {app.salary && (
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            {app.salary}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Applied{" "}
                          {new Date(app.appliedDate).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Interview Rounds */}
                      {app.interviewRounds &&
                        app.interviewRounds.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm font-semibold mb-2">
                              Interview Rounds:
                            </p>
                            <div className="space-y-2">
                              {app.interviewRounds.map((round, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      round.status === "Passed"
                                        ? "bg-green-500"
                                        : round.status === "Failed"
                                          ? "bg-red-500"
                                          : round.status === "Completed"
                                            ? "bg-blue-500"
                                            : "bg-gray-400"
                                    }`}
                                  ></div>
                                  <span className="font-medium">
                                    {round.roundName}
                                  </span>
                                  <span className="text-gray-500">•</span>
                                  <span className="text-gray-600">
                                    {round.roundDate
                                      ? new Date(
                                          round.roundDate,
                                        ).toLocaleDateString()
                                      : "TBD"}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded text-xs ${
                                      round.status === "Passed"
                                        ? "bg-green-100 text-green-700"
                                        : round.status === "Failed"
                                          ? "bg-red-100 text-red-700"
                                          : round.status === "Completed"
                                            ? "bg-blue-100 text-blue-700"
                                            : "bg-gray-100 text-gray-700"
                                    }`}
                                  >
                                    {round.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* Offer Details */}
                      {app.offerDetails?.offered && (
                        <div className="mt-3 pt-3 border-t bg-yellow-50 -mx-6 -mb-6 px-6 py-4 rounded-b-xl">
                          <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-yellow-600" />
                            Offer Details
                          </p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-600">CTC</p>
                              <p className="font-bold text-green-600">
                                {app.offerDetails.ctc}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Joining Date</p>
                              <p className="font-medium">
                                {app.offerDetails.joiningDate
                                  ? new Date(
                                      app.offerDetails.joiningDate,
                                    ).toLocaleDateString()
                                  : "TBD"}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Acceptance</p>
                              <p
                                className={`font-medium ${
                                  app.offerDetails.acceptanceStatus ===
                                  "Accepted"
                                    ? "text-green-600"
                                    : app.offerDetails.acceptanceStatus ===
                                        "Declined"
                                      ? "text-red-600"
                                      : "text-yellow-600"
                                }`}
                              >
                                {app.offerDetails.acceptanceStatus || "Pending"}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => onDelete("jobApplication", app._id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {app.notes && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-gray-600">{app.notes}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}

// Preferences Tab Component
function PreferencesTab({ profile, onAdd }) {
  const prefs = profile?.careerPreferences || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Career Preferences</h3>
        <button onClick={onAdd} className="btn btn-primary">
          <Edit2 className="w-4 h-4" />
          Update Preferences
        </button>
      </div>

      <div className="card">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">
              Target Roles
            </p>
            {prefs.targetRoles && prefs.targetRoles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {prefs.targetRoles.map((role, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                  >
                    {role}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Not specified</p>
            )}
          </div>

          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">
              Preferred Locations
            </p>
            {prefs.preferredLocations && prefs.preferredLocations.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {prefs.preferredLocations.map((loc, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" />
                    {loc}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Not specified</p>
            )}
          </div>

          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">
              Expected Salary
            </p>
            <p className="text-gray-700">
              {prefs.expectedSalary || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">
              Willing to Relocate
            </p>
            <p className="text-gray-700">
              {prefs.willingToRelocate ? "Yes" : "No"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Modal Component (Simplified - you'll need to expand this for each form type)
function Modal({ type, data, setData, onSubmit, onClose, saving }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">
              {type === "basic" && "Edit Basic Info"}
              {type === "semester" && "Add Semester"}
              {type === "skill" && "Add Skill"}
              {type === "project" && "Add Project"}
              {type === "internship" && "Add Internship"}
              {type === "activity" && "Add Activity"}
              {type === "hackathon" && "Add Hackathon"}
              {type === "publication" && "Add Publication"}
              {type === "certification" && "Add Certification"}
              {type === "preferences" && "Update Career Preferences"}
              {type === "jobApplication" &&
                (data._id ? "Edit Application" : "Add Job Application")}
              {type === "placementStatus" && "Update Placement Status"}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Job Application Form */}
            {type === "jobApplication" && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={data.companyName || ""}
                    onChange={(e) =>
                      setData({ ...data, companyName: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Google, Microsoft"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={data.jobTitle || ""}
                    onChange={(e) =>
                      setData({ ...data, jobTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Software Engineer"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Job Type *
                    </label>
                    <select
                      required
                      value={data.jobType || "Full-time"}
                      onChange={(e) =>
                        setData({ ...data, jobType: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Application Status
                    </label>
                    <select
                      value={data.applicationStatus || "Applied"}
                      onChange={(e) =>
                        setData({ ...data, applicationStatus: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview Scheduled">
                        Interview Scheduled
                      </option>
                      <option value="Technical Round">Technical Round</option>
                      <option value="HR Round">HR Round</option>
                      <option value="Final Round">Final Round</option>
                      <option value="Offer Received">Offer Received</option>
                      <option value="Offer Accepted">Offer Accepted</option>
                      <option value="Offer Rejected">Offer Rejected</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={data.location || ""}
                      onChange={(e) =>
                        setData({ ...data, location: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Bangalore, Remote"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Salary/Package
                    </label>
                    <input
                      type="text"
                      value={data.salary || ""}
                      onChange={(e) =>
                        setData({ ...data, salary: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 12 LPA, $80k"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Notes
                  </label>
                  <textarea
                    value={data.notes || ""}
                    onChange={(e) =>
                      setData({ ...data, notes: e.target.value })
                    }
                    rows="3"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Any additional notes..."
                  />
                </div>
              </>
            )}

            {/* Placement Status Form */}
            {type === "placementStatus" && (
              <>
                <div>
                  <label className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      checked={data.isPlaced || false}
                      onChange={(e) =>
                        setData({ ...data, isPlaced: e.target.checked })
                      }
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="font-medium">Currently Placed</span>
                  </label>
                </div>
                {data.isPlaced && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        required={data.isPlaced}
                        value={data.companyName || ""}
                        onChange={(e) =>
                          setData({ ...data, companyName: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Designation *
                      </label>
                      <input
                        type="text"
                        required={data.isPlaced}
                        value={data.designation || ""}
                        onChange={(e) =>
                          setData({ ...data, designation: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          CTC/Package *
                        </label>
                        <input
                          type="text"
                          required={data.isPlaced}
                          value={data.ctc || ""}
                          onChange={(e) =>
                            setData({ ...data, ctc: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., 12 LPA"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Job Type
                        </label>
                        <select
                          value={data.jobType || "Full-time"}
                          onChange={(e) =>
                            setData({ ...data, jobType: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Full-time">Full-time</option>
                          <option value="Internship">Internship</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contract">Contract</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Location
                        </label>
                        <input
                          type="text"
                          value={data.location || ""}
                          onChange={(e) =>
                            setData({ ...data, location: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Employment Mode
                        </label>
                        <select
                          value={data.employmentMode || "On-site"}
                          onChange={(e) =>
                            setData({ ...data, employmentMode: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="On-site">On-site</option>
                          <option value="Remote">Remote</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Joining Date
                      </label>
                      <input
                        type="date"
                        value={
                          data.joiningDate
                            ? new Date(data.joiningDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          setData({ ...data, joiningDate: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {/* Placeholder for other forms */}
            {!["jobApplication", "placementStatus"].includes(type) && (
              <p className="text-gray-600">
                Form for {type} will be implemented here
              </p>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary flex-1"
              >
                {saving ? "Saving..." : "Save"}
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
