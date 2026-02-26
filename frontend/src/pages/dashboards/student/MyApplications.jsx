import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  AlertCircle,
  Calendar,
  Building2,
  MapPin,
  DollarSign,
  Eye,
  FileText,
  GraduationCap,
  Code,
  BookOpen,
  Target,
  Map,
  User,
  TrendingUp,
} from "lucide-react";
import { placementDriveService } from "../../../services";

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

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
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await placementDriveService.getMyApplications();
      setApplications(response.data.data);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredApplications = applications.filter((app) => {
    if (filterStatus === "all") return true;
    return app.status === filterStatus;
  });

  const getStatusConfig = (status) => {
    const configs = {
      Applied: {
        color: "blue",
        icon: Clock,
        bg: "bg-blue-100",
        text: "text-blue-700",
      },
      "Under Review": {
        color: "yellow",
        icon: AlertCircle,
        bg: "bg-yellow-100",
        text: "text-yellow-700",
      },
      Shortlisted: {
        color: "green",
        icon: CheckCircle2,
        bg: "bg-green-100",
        text: "text-green-700",
      },
      Rejected: {
        color: "red",
        icon: XCircle,
        bg: "bg-red-100",
        text: "text-red-700",
      },
      Selected: {
        color: "purple",
        icon: Award,
        bg: "bg-purple-100",
        text: "text-purple-700",
      },
      Withdrawn: {
        color: "gray",
        icon: XCircle,
        bg: "bg-gray-100",
        text: "text-gray-700",
      },
    };
    return configs[status] || configs["Applied"];
  };

  const getStats = () => {
    return {
      total: applications.length,
      selected: applications.filter((a) => a.status === "Selected").length,
      shortlisted: applications.filter((a) => a.status === "Shortlisted")
        .length,
      pending: applications.filter((a) =>
        ["Applied", "Under Review"].includes(a.status),
      ).length,
    };
  };

  const stats = getStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading applications...</p>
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
                  className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-gray-700 hover:bg-gray-100"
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
          <h1 className="text-3xl font-bold mb-2">My Applications</h1>
          <p className="text-gray-600">
            Track all your placement applications in one place
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatsCard
            icon={Briefcase}
            label="Total Applied"
            value={stats.total}
            color="blue"
          />
          <StatsCard
            icon={Award}
            label="Selected"
            value={stats.selected}
            color="purple"
          />
          <StatsCard
            icon={CheckCircle2}
            label="Shortlisted"
            value={stats.shortlisted}
            color="green"
          />
          <StatsCard
            icon={Clock}
            label="Pending"
            value={stats.pending}
            color="yellow"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            "all",
            "Applied",
            "Under Review",
            "Shortlisted",
            "Selected",
            "Rejected",
            "Withdrawn",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                filterStatus === status
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {status === "all" ? "All Applications" : status}
              {status !== "all" && (
                <span className="ml-2 text-xs opacity-75">
                  ({applications.filter((a) => a.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <div className="card text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No applications found</h3>
            <p className="text-gray-600 mb-6">
              {filterStatus === "all"
                ? "You haven't applied to any placement drives yet"
                : `No applications with status: ${filterStatus}`}
            </p>
            <Link
              to="/dashboard/student/placements"
              className="btn btn-primary"
            >
              Browse Placement Drives
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app) => {
              const statusConfig = getStatusConfig(app.status);
              const StatusIcon = statusConfig.icon;
              const drive = app.placementDrive;

              return (
                <div
                  key={app._id}
                  className="card hover:shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
                        {drive.companyName.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg mb-1">
                          {drive.companyName}
                        </h3>
                        <p className="text-gray-700 font-medium mb-2">
                          {drive.jobTitle}
                        </p>
                        <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                            {drive.jobType}
                          </span>
                          {drive.workMode && (
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                              {drive.workMode}
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                          {drive.salary && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span>
                                {drive.salary.currency}{" "}
                                {drive.salary.min?.toLocaleString()} -{" "}
                                {drive.salary.max?.toLocaleString()}
                              </span>
                            </div>
                          )}
                          {drive.locations && drive.locations.length > 0 && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span className="truncate">
                                {drive.locations.join(", ")}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="text-right">
                      <div
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg ${statusConfig.bg} ${statusConfig.text} mb-2`}
                      >
                        <StatusIcon className="w-5 h-5" />
                        <span className="font-semibold">{app.status}</span>
                      </div>
                      <p className="text-xs text-gray-600">
                        Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  {app.rounds && app.rounds.length > 0 && (
                    <div className="border-t pt-4 mb-4">
                      <p className="text-sm font-semibold mb-3">
                        Interview Progress
                      </p>
                      <div className="flex items-center gap-2 overflow-x-auto">
                        {app.rounds.map((round, idx) => (
                          <div key={idx} className="flex items-center">
                            <div
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg whitespace-nowrap ${
                                round.status === "Cleared"
                                  ? "bg-green-100 text-green-700"
                                  : round.status === "Rejected"
                                    ? "bg-red-100 text-red-700"
                                    : round.status === "Completed"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {round.status === "Cleared" && (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                              {round.status === "Rejected" && (
                                <XCircle className="w-4 h-4" />
                              )}
                              {round.status === "Pending" && (
                                <Clock className="w-4 h-4" />
                              )}
                              <span className="text-xs font-medium">
                                {round.roundName}
                              </span>
                            </div>
                            {idx < app.rounds.length - 1 && (
                              <div className="w-8 h-0.5 bg-gray-300 mx-1"></div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Offer Details */}
                  {app.offerDetails?.offered && (
                    <div className="border-t pt-4 mb-4">
                      <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Award className="w-5 h-5 text-green-600" />
                          <p className="font-bold text-green-900">
                            Offer Received!
                          </p>
                        </div>
                        {app.offerDetails.salary && (
                          <p className="text-sm text-green-800 mb-1">
                            Package: {drive.salary.currency}{" "}
                            {app.offerDetails.salary.toLocaleString()}/year
                          </p>
                        )}
                        {app.offerDetails.joiningDate && (
                          <p className="text-sm text-green-800">
                            Joining:{" "}
                            {new Date(
                              app.offerDetails.joiningDate,
                            ).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      <p>
                        Readiness Score:{" "}
                        <span className="font-bold text-blue-600">
                          {app.profileSnapshot?.placementReadiness
                            ?.overallScore || 0}
                          /100
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        navigate(`/dashboard/student/placements/${drive._id}`)
                      }
                      className="btn btn-secondary flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Drive
                    </button>
                  </div>
                </div>
              );
            })}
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
