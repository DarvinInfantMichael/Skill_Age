import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  TrendingUp,
  Award,
  Search,
  Filter,
  Star,
  ThumbsUp,
  Users,
  GraduationCap,
  Code,
  FileText,
  Target,
  Map,
  User,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { placementDriveService } from "../../../services";

export default function PlacementDrives() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedDrive, setSelectedDrive] = useState(null);

  const menuItems = [
    { icon: GraduationCap, label: "Dashboard", path: "/dashboard/student" },
    {
      icon: BookOpen,
      label: "Academics",
      path: "/dashboard/student/academics",
    },
    {
      icon: Code,
      label: "Skills & Projects",
      path: "/dashboard/student/skills",
    },
    { icon: FileText, label: "Resume", path: "/dashboard/student/resume" },
    {
      icon: Briefcase,
      label: "Placements",
      path: "/dashboard/student/placements",
      active: true,
    },
    {
      icon: Target,
      label: "AI Assistant",
      path: "/dashboard/student/assistant",
    },
    { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
    { icon: User, label: "Profile", path: "/dashboard/student/profile" },
  ];

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const response = await placementDriveService.getDrives();
      setDrives(response.data.data);
    } catch (error) {
      console.error("Failed to fetch drives:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDrives = drives.filter((drive) => {
    const matchesSearch =
      drive.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      drive.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const normalizedJobType = String(drive.jobType || "")
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (filterType === "all") return matchesSearch;
    if (filterType === "applied") return matchesSearch && drive.hasApplied;
    if (filterType === "not-applied") return matchesSearch && !drive.hasApplied;
    if (filterType === "internship")
      return matchesSearch && normalizedJobType.includes("intern");
    if (filterType === "full-time")
      return matchesSearch && normalizedJobType === "full-time";

    return matchesSearch;
  });

  const getStatusBadge = (drive) => {
    if (!drive.hasApplied) return null;

    const statusConfig = {
      Applied: { color: "blue", icon: Clock },
      "Under Review": { color: "yellow", icon: AlertCircle },
      Shortlisted: { color: "green", icon: CheckCircle2 },
      Rejected: { color: "red", icon: XCircle },
      Selected: { color: "purple", icon: Award },
      Withdrawn: { color: "gray", icon: XCircle },
    };

    const config =
      statusConfig[drive.applicationStatus] || statusConfig["Applied"];
    const Icon = config.icon;

    return (
      <div
        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-${config.color}-100 text-${config.color}-700`}
      >
        <Icon className="w-3 h-3" />
        {drive.applicationStatus}
      </div>
    );
  };

  const getDaysLeft = (deadline) => {
    const days = Math.ceil(
      (new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24),
    );
    if (days < 0) return "Expired";
    if (days === 0) return "Today";
    if (days === 1) return "1 day left";
    return `${days} days left`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading placement drives...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SkillSage AI
            </span>
          </Link>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    item.active
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">Placement Drives</h1>
              <p className="text-gray-600">
                Explore and apply to placement opportunities
              </p>
            </div>
            <Link
              to="/dashboard/student/placements/applications"
              className="btn btn-secondary flex items-center gap-2"
            >
              <FileText className="w-5 h-5" />
              Track My Applications
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={Briefcase}
            label="Active Drives"
            value={drives.length}
            color="blue"
          />
          <StatsCard
            icon={CheckCircle2}
            label="Applied"
            value={drives.filter((d) => d.hasApplied).length}
            color="green"
          />
          <StatsCard
            icon={Clock}
            label="Closing Soon"
            value={
              drives.filter((d) => {
                const days = Math.ceil(
                  (new Date(d.applicationDeadline) - new Date()) /
                    (1000 * 60 * 60 * 24),
                );
                return days <= 3 && days >= 0;
              }).length
            }
            color="yellow"
          />
          <StatsCard
            icon={Building2}
            label="Companies"
            value={new Set(drives.map((d) => d.companyName)).size}
            color="purple"
          />
        </div>

        {/* Search and Filters */}
        <div className="card mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search companies or job titles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Drives</option>
              <option value="applied">Applied</option>
              <option value="not-applied">Not Applied</option>
              <option value="full-time">Full-time Only</option>
              <option value="internship">Internships Only</option>
            </select>
          </div>
        </div>

        {/* Drives Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDrives.map((drive) => (
            <div
              key={drive._id}
              className="card hover:shadow-xl transition-all cursor-pointer group"
              onClick={() =>
                navigate(`/dashboard/student/placements/${drive._id}`)
              }
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
                    {drive.companyName.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg group-hover:text-blue-600 transition-colors truncate">
                      {drive.companyName}
                    </h3>
                    <p className="text-gray-700 font-medium truncate">
                      {drive.jobTitle}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                      <span
                        className={`px-2 py-0.5 rounded text-xs border ${
                          drive.type === "External"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        {drive.type === "External"
                          ? "External Job"
                          : "Campus Drive"}
                      </span>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs border border-gray-200">
                        {drive.jobType}
                      </span>
                      {drive.workMode && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs border border-gray-200">
                          {drive.workMode}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {getStatusBadge(drive)}
              </div>

              {/* Details */}
              <div className="space-y-2 mb-4">
                {drive.salary && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-gray-900">
                      {drive.salary.currency}{" "}
                      {drive.salary.min?.toLocaleString()} -{" "}
                      {drive.salary.max?.toLocaleString()}
                    </span>
                  </div>
                )}

                {drive.locations && drive.locations.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">
                      {drive.locations.join(", ")}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Deadline:{" "}
                    {new Date(drive.applicationDeadline).toLocaleDateString()}
                  </span>
                  <span
                    className={`ml-auto font-medium ${
                      getDaysLeft(drive.applicationDeadline) === "Today"
                        ? "text-red-600"
                        : parseInt(getDaysLeft(drive.applicationDeadline)) <= 3
                          ? "text-orange-600"
                          : "text-gray-600"
                    }`}
                  >
                    {getDaysLeft(drive.applicationDeadline)}
                  </span>
                </div>
              </div>

              {/* Eligibility */}
              {drive.eligibilityCriteria && (
                <div className="border-t pt-3 mb-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {drive.eligibilityCriteria.minCGPA > 0 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                        Min CGPA: {drive.eligibilityCriteria.minCGPA}
                      </span>
                    )}
                    {drive.eligibilityCriteria.maxBacklogs !== undefined && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                        Max Backlogs: {drive.eligibilityCriteria.maxBacklogs}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-4 text-xs text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {drive.stats?.totalApplications || 0} applied
                  </div>
                  {drive.stats?.averageRating > 0 && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {drive.stats.averageRating.toFixed(1)} (
                      {drive.stats.totalReviews} reviews)
                    </div>
                  )}
                </div>

                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                  View Details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDrives.length === 0 && (
          <div className="card text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">
              No placement drives found
            </h3>
            <p className="text-gray-600">
              {searchTerm || filterType !== "all"
                ? "Try adjusting your search or filters"
                : "Check back later for new opportunities"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function StatsCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: "from-blue-500 to-blue-600",
    green: "from-green-500 to-green-600",
    yellow: "from-yellow-500 to-yellow-600",
    purple: "from-purple-500 to-purple-600",
  };

  return (
    <div className="card">
      <div
        className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center mb-3`}
      >
        <Icon className="w-6 h-6 text-white" />
      </div>
      <p className="text-2xl font-bold mb-1">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}
