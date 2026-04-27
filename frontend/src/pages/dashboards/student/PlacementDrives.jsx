import { useState, useEffect } from "react";
import Pagination, { paginate } from "../../../components/common/Pagination";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  Award,
  Search,
  Star,
  Users,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Globe,
  GraduationCap,
} from "lucide-react";
import { placementDriveService } from "../../../services";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { studentMenuItems } from "../../../constants/studentMenu";

export default function PlacementDrives() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("campus"); // "campus" | "jobs"
  const [filterJobType, setFilterJobType] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, activeTab, filterJobType]);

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

  // Split drives into campus vs public jobs/internships
  const campusDrives = drives.filter(
    (d) => d.type === "Campus" || d.visibility === "campus",
  );
  const publicListings = drives.filter(
    (d) => d.type === "External" || d.visibility === "public",
  );

  const currentList = activeTab === "campus" ? campusDrives : publicListings;

  const filteredDrives = currentList.filter((drive) => {
    const matchesSearch =
      drive.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      drive.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (activeTab === "jobs") {
      const jt = (drive.jobType || "").toLowerCase();
      if (filterJobType === "internship") return jt.includes("intern");
      if (filterJobType === "full-time") return jt === "full-time";
    }
    return true;
  });

  const getStatusBadge = (drive) => {
    if (!drive.hasApplied) return null;
    const statusConfig = {
      Applied: { color: "bg-blue-100 text-blue-700", icon: Clock },
      "Under Review": { color: "bg-yellow-100 text-yellow-700", icon: AlertCircle },
      Shortlisted: { color: "bg-green-100 text-green-700", icon: CheckCircle2 },
      Rejected: { color: "bg-red-100 text-red-700", icon: XCircle },
      Selected: { color: "bg-purple-100 text-purple-700", icon: Award },
      Withdrawn: { color: "bg-gray-100 text-gray-700", icon: XCircle },
    };
    const config = statusConfig[drive.applicationStatus] || statusConfig["Applied"];
    const Icon = config.icon;
    return (
      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3" />
        {drive.applicationStatus}
      </div>
    );
  };

  const getDaysLeft = (deadline) => {
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return "Expired";
    if (days === 0) return "Today";
    if (days === 1) return "1 day left";
    return `${days} days left`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="student" menuItems={studentMenuItems} />
        <div className="dashboard-content">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading opportunities…</p>
          </div>
        </div>
      </div>
    );
  }

  const { slice, totalPages } = paginate(filteredDrives, page, 6);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <main className="dashboard-content">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Opportunities</h1>
            <p className="text-sm text-slate-400">Campus drives, jobs, and internships</p>
          </div>
          <Link
            to="/dashboard/student/placements/applications"
            className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg text-slate-600 hover:bg-gray-50 transition-colors"
          >
            My Applications
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-5">
          <StatsCard label="Campus Drives" value={campusDrives.length} />
          <StatsCard label="Jobs & Internships" value={publicListings.length} />
          <StatsCard label="Applied" value={drives.filter((d) => d.hasApplied).length} />
          <StatsCard
            label="Closing Soon"
            value={drives.filter((d) => {
              const days = Math.ceil((new Date(d.applicationDeadline) - new Date()) / (1000 * 60 * 60 * 24));
              return days <= 3 && days >= 0;
            }).length}
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab("campus")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === "campus"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Campus Drives
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">
              {campusDrives.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === "jobs"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Globe className="w-4 h-4" />
            Jobs & Internships
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-green-100 text-green-700">
              {publicListings.length}
            </span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="card mb-5">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={activeTab === "campus" ? "Search campus drives…" : "Search jobs or companies…"}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            {activeTab === "jobs" && (
              <select
                value={filterJobType}
                onChange={(e) => setFilterJobType(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="full-time">Full-time</option>
                <option value="internship">Internships</option>
              </select>
            )}
          </div>
        </div>

        {/* Drives Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {slice.map((drive) => (
            <DriveCard
              key={drive._id}
              drive={drive}
              activeTab={activeTab}
              getStatusBadge={getStatusBadge}
              getDaysLeft={getDaysLeft}
              onClick={() => navigate(`/dashboard/student/placements/${drive._id}`)}
            />
          ))}
        </div>

        <Pagination page={page} totalPages={totalPages} onPage={setPage} />

        {filteredDrives.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-sm font-medium text-slate-600">
              {activeTab === "campus" ? "No campus drives available" : "No jobs or internships found"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {searchTerm ? "Try adjusting your search" : "Check back later for new opportunities"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function DriveCard({ drive, activeTab, getStatusBadge, getDaysLeft, onClick }) {
  return (
    <div
      className="card hover:shadow-xl transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4 flex-1">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold shrink-0">
            {drive.companyName.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate leading-tight">
              {drive.companyName}
            </h3>
            <p className="text-slate-500 text-xs truncate mt-0.5">{drive.jobTitle}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`px-2 py-0.5 rounded text-xs border ${
                drive.jobType === "Internship"
                  ? "bg-orange-50 text-orange-700 border-orange-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}>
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

      <div className="space-y-2 mb-4">
        {drive.salary && (drive.salary.min || drive.salary.max) && (
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-green-600" />
            <span className="font-medium text-gray-900">
              {drive.salary.currency} {drive.salary.min?.toLocaleString()} – {drive.salary.max?.toLocaleString()}
            </span>
          </div>
        )}
        {drive.locations?.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{drive.locations.join(", ")}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>Deadline: {new Date(drive.applicationDeadline).toLocaleDateString()}</span>
          <span className={`ml-auto font-medium text-xs ${
            getDaysLeft(drive.applicationDeadline) === "Today" ? "text-red-600"
            : parseInt(getDaysLeft(drive.applicationDeadline)) <= 3 ? "text-orange-600"
            : "text-gray-500"
          }`}>
            {getDaysLeft(drive.applicationDeadline)}
          </span>
        </div>
      </div>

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

      <div className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-4 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {drive.stats?.totalApplications || 0} applied
          </div>
          {drive.stats?.averageRating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              {drive.stats.averageRating.toFixed(1)} ({drive.stats.totalReviews} reviews)
            </div>
          )}
        </div>
        <button className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
          View Details <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function StatsCard({ label, value }) {
  return (
    <div className="card">
      <div className="text-2xl font-bold text-slate-800 mb-1">{value}</div>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}

