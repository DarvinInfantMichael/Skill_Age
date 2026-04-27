import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  Star,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  Briefcase,
  LayoutDashboard,
  Settings,
  MessageSquare,
  Target,
  Calendar,
  ChevronDown,
  ChevronUp,
  Plus,
  Save,
} from "lucide-react";
import { placementDriveService } from "../../../services";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";

const menuItems = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    path: "/dashboard/placement-officer",
  },
  {
    icon: Users,
    label: "Students",
    path: "/dashboard/placement-officer/students",
  },
  {
    icon: Briefcase,
    label: "Placement Drives",
    path: "/dashboard/placement-officer/drives",
  },
  {
    icon: Building2,
    label: "Companies",
    path: "/dashboard/placement-officer/companies",
  },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/placement-officer/assistant",
  },
];

export default function InstitutionDriveDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [drive, setDrive] = useState(null);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("applications");

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");
  const [cgpaFilter, setCgpaFilter] = useState("");

  // Round management
  const [expandedRounds, setExpandedRounds] = useState({}); // appId -> bool
  const [roundEdits, setRoundEdits] = useState({}); // appId -> rounds[]
  const [savingRounds, setSavingRounds] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [driveRes, appsRes] = await Promise.all([
          placementDriveService.getDriveDetails(id),
          placementDriveService.getDriveApplications(id),
        ]);
        setDrive(driveRes.data?.data?.drive || driveRes.data?.data);
        setApplications(appsRes.data?.data || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const updateStatus = async (appId, newStatus) => {
    try {
      await placementDriveService.updateApplicationStatus(appId, {
        status: newStatus,
      });
      // Update local state
      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, status: newStatus } : app,
        ),
      );
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update status");
    }
  };

  const toggleRounds = (appId, currentRounds) => {
    setExpandedRounds((prev) => ({ ...prev, [appId]: !prev[appId] }));
    if (!roundEdits[appId]) {
      // Initialize with current rounds or drive's selection rounds
      const initial = currentRounds?.length
        ? currentRounds.map((r) => ({ ...r }))
        : (drive?.selectionRounds || []).map((r) => ({
            roundName: r.name,
            status: "Pending",
            scheduledDate: "",
            feedback: "",
            score: "",
          }));
      setRoundEdits((prev) => ({ ...prev, [appId]: initial }));
    }
  };

  const updateRoundField = (appId, idx, field, value) => {
    setRoundEdits((prev) => {
      const rounds = [...(prev[appId] || [])];
      rounds[idx] = { ...rounds[idx], [field]: value };
      return { ...prev, [appId]: rounds };
    });
  };

  const saveRounds = async (appId) => {
    try {
      setSavingRounds((prev) => ({ ...prev, [appId]: true }));
      const rounds = roundEdits[appId] || [];
      await placementDriveService.updateApplicationRounds(appId, { rounds });
      setApplications((prev) =>
        prev.map((app) => (app._id === appId ? { ...app, rounds } : app)),
      );
      setExpandedRounds((prev) => ({ ...prev, [appId]: false }));
    } catch (error) {
      console.error("Failed to save rounds:", error);
      alert("Failed to save rounds");
    } finally {
      setSavingRounds((prev) => ({ ...prev, [appId]: false }));
    }
  };

  const filteredApplications = (applications || []).filter((app) => {
    if (statusFilter !== "all" && app.status !== statusFilter) return false;
    const cgpa = app.profileSnapshot?.academic?.cgpa || 0;
    if (cgpaFilter && cgpa < parseFloat(cgpaFilter)) return false;
    return true;
  });

  const getStatusBadge = (status) => {
    const configs = {
      Applied: {
        color: "blue",
        icon: Clock,
        bg: "bg-blue-100",
        text: "text-blue-700",
      },
      "Under Review": {
        color: "yellow",
        icon: Clock,
        bg: "bg-yellow-100",
        text: "text-yellow-700",
      },
      Shortlisted: {
        color: "purple",
        icon: CheckCircle,
        bg: "bg-purple-100",
        text: "text-purple-700",
      },
      Selected: {
        color: "green",
        icon: CheckCircle,
        bg: "bg-green-100",
        text: "text-green-700",
      },
      Rejected: {
        color: "red",
        icon: XCircle,
        bg: "bg-red-100",
        text: "text-red-700",
      },
      Withdrawn: {
        color: "gray",
        icon: XCircle,
        bg: "bg-gray-100",
        text: "text-gray-700",
      },
    };
    const config = configs[status] || configs["Applied"];
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
      >
        <Icon className="w-3 h-3" />
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="placement-officer" menuItems={menuItems} />
        <div className="dashboard-content flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium">Loading drive details...</p>
        </div>
      </div>
    );
  }

  if (!drive) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="placement-officer" menuItems={menuItems} />
        <div className="dashboard-content">
          <button
            onClick={() => navigate("/dashboard/placement-officer/drives")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Drives
          </button>
          <div className="card text-center py-16">
            <XCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800">
              Drive not found
            </h2>
            <p className="text-gray-500">
              The placement drive you're looking for doesn't exist or you don't
              have access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/dashboard/placement-officer/drives")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Drives
          </button>

          <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 flex items-center justify-center text-3xl font-bold text-blue-600 shadow-sm">
                {(drive.companyName || "??").substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">
                  {drive.companyName}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-gray-600 mt-2">
                  <span className="font-medium text-lg text-gray-700">
                    {drive.jobTitle}
                  </span>
                  <span className="text-gray-300 text-xl font-light">|</span>
                  <span className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-sm">
                    {drive.jobType}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                      drive.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {drive.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <StatsBox
                label="Applications"
                value={applications.length}
                color="blue"
              />
              <StatsBox
                label="Shortlisted"
                value={
                  applications.filter((a) => a.status === "Shortlisted").length
                }
                color="purple"
              />
              <StatsBox
                label="Selected"
                value={
                  applications.filter((a) => a.status === "Selected").length
                }
                color="green"
              />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <div className="flex gap-8">
            {["applications", "details"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-2 font-bold text-sm uppercase tracking-wider transition-all relative ${
                  activeTab === tab
                    ? "text-blue-600"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "applications" && (
          <div className="space-y-6">
            {/* Filters Bar */}
            <div className="card shadow-sm border-gray-100">
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <div className="flex items-center gap-2 text-gray-400">
                  <Filter className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">
                    Filters
                  </span>
                </div>

                <div className="flex flex-1 flex-wrap gap-4">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="pl-4 pr-10 py-2 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    <option value="all">All Status</option>
                    <option value="Applied">Applied</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <div className="relative">
                    <input
                      type="number"
                      placeholder="Min CGPA"
                      value={cgpaFilter}
                      onChange={(e) => setCgpaFilter(e.target.value)}
                      className="pl-4 pr-4 py-2 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none w-32 transition-all"
                    />
                  </div>
                </div>

                <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold text-sm bg-blue-50 px-4 py-2 rounded-xl transition-colors">
                  <Download className="w-4 h-4" /> Export All
                </button>
              </div>
            </div>

            {/* Applications Table */}
            <div className="card p-0 overflow-hidden shadow-sm border-gray-100">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="px-6 py-5 font-bold text-gray-500 uppercase tracking-wider text-xs">
                        Student
                      </th>
                      <th className="px-6 py-5 font-bold text-gray-500 uppercase tracking-wider text-xs">
                        Academic Profile
                      </th>
                      <th className="px-6 py-5 font-bold text-gray-500 uppercase tracking-wider text-xs text-center">
                        Skills
                      </th>
                      <th className="px-6 py-5 font-bold text-gray-500 uppercase tracking-wider text-xs">
                        Status
                      </th>
                      <th className="px-6 py-5 font-bold text-gray-500 uppercase tracking-wider text-xs">
                        Readiness
                      </th>
                      <th className="px-6 py-5 font-bold text-gray-500 uppercase tracking-wider text-xs text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredApplications.map((app) => (
                      <tr
                        key={app._id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                              {app.profileSnapshot?.personalInfo
                                ?.firstName?.[0] || "S"}
                              {app.profileSnapshot?.personalInfo
                                ?.lastName?.[0] || ""}
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">
                                {app.profileSnapshot?.personalInfo?.firstName}{" "}
                                {app.profileSnapshot?.personalInfo?.lastName}
                              </div>
                              <div className="text-gray-400 text-xs">
                                {app.profileSnapshot?.personalInfo?.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`font-bold text-sm ${
                                (app.profileSnapshot?.academic?.cgpa || 0) >=
                                8.5
                                  ? "text-green-600"
                                  : (app.profileSnapshot?.academic?.cgpa ||
                                        0) >= 7.5
                                    ? "text-blue-600"
                                    : "text-gray-600"
                              }`}
                            >
                              CGPA:{" "}
                              {(
                                app.profileSnapshot?.academic?.cgpa || 0
                              ).toFixed(2)}
                            </span>
                            {(app.profileSnapshot?.academic?.backlogs || 0) >
                              0 && (
                              <span className="text-[10px] font-bold text-red-500 bg-red-50 w-fit px-1.5 py-0.5 rounded-md uppercase">
                                {app.profileSnapshot.academic.backlogs} Backlogs
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-wrap gap-1.5 justify-center max-w-[200px]">
                            {(app.profileSnapshot?.skills || [])
                              .slice(0, 3)
                              .map((skill, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 bg-white border border-gray-200 text-gray-600 rounded text-[10px] font-bold"
                                >
                                  {skill.name}
                                </span>
                              ))}
                            {(app.profileSnapshot?.skills || []).length > 3 && (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-400 rounded text-[10px] font-bold">
                                +
                                {(app.profileSnapshot?.skills || []).length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          {getStatusBadge(app.status)}
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 w-16 bg-gray-100 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full shadow-sm"
                                style={{
                                  width: `${app.profileSnapshot?.placementReadiness?.overallScore || 0}%`,
                                }}
                              ></div>
                            </div>
                            <span className="text-xs font-bold text-gray-500">
                              {app.profileSnapshot?.placementReadiness
                                ?.overallScore || 0}
                              %
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex justify-end gap-2">
                            {app.status === "Applied" && (
                              <>
                                <button
                                  onClick={() =>
                                    updateStatus(app._id, "Shortlisted")
                                  }
                                  className="text-[10px] font-bold px-3 py-1.5 bg-purple-600 text-white hover:bg-purple-700 rounded-xl transition-colors shadow-sm"
                                >
                                  Shortlist
                                </button>
                                <button
                                  onClick={() =>
                                    updateStatus(app._id, "Rejected")
                                  }
                                  className="text-[10px] font-bold px-3 py-1.5 bg-white text-red-600 border border-red-200 hover:bg-red-50 rounded-xl transition-colors"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {app.status === "Shortlisted" && (
                              <button
                                onClick={() =>
                                  updateStatus(app._id, "Selected")
                                }
                                className="text-[10px] font-bold px-4 py-1.5 bg-green-600 text-white hover:bg-green-700 rounded-xl transition-colors shadow-sm"
                              >
                                Select
                              </button>
                            )}
                            <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors">
                              <MoreHorizontal className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredApplications.length === 0 && (
                      <tr>
                        <td colSpan="6" className="px-6 py-16 text-center">
                          <div className="flex flex-col items-center">
                            <Users className="w-12 h-12 text-gray-200 mb-2" />
                            <p className="text-gray-400 font-medium">
                              No applications found matching filters
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "details" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
            <div className="lg:col-span-2 space-y-8">
              <div className="card shadow-sm border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" /> Job Description
                </h3>
                <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
                  {drive.jobDescription}
                </div>
              </div>

              <div className="card shadow-sm border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-600" /> Required Skills
                  & Benefits
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(drive.eligibilityCriteria?.skills || []).map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-purple-50 text-purple-700 border border-purple-100 rounded-xl font-bold text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card shadow-sm border-gray-100 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
                <h3 className="font-bold text-sm uppercase tracking-wider mb-6 opacity-80">
                  Eligibility Criteria
                </h3>
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b border-white/10 pb-4">
                    <span className="text-sm opacity-80">Min CGPA</span>
                    <span className="text-2xl font-bold">
                      {drive.eligibilityCriteria?.minCGPA || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-4">
                    <span className="text-sm opacity-80">Max Backlogs</span>
                    <span className="text-2xl font-bold">
                      {drive.eligibilityCriteria?.maxBacklogs || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm opacity-80">Allowed Batches</span>
                    <span className="font-bold">
                      {(drive.eligibilityCriteria?.allowedBatches || []).join(
                        ", ",
                      ) || "All"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="card shadow-sm border-gray-100">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-6">
                  Drive Timeline
                </h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-tight">
                        Application Deadline
                      </p>
                      <p className="font-bold text-gray-800">
                        {drive.applicationDeadline
                          ? new Date(
                              drive.applicationDeadline,
                            ).toLocaleDateString()
                          : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-tight">
                        Drive Date
                      </p>
                      <p className="font-bold text-gray-800">
                        {drive.driveDate
                          ? new Date(drive.driveDate).toLocaleDateString()
                          : "TBD"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatsBox({ label, value, color }) {
  const colors = {
    blue: "text-blue-600",
    purple: "text-purple-600",
    green: "text-emerald-600",
  };
  return (
    <div className="bg-white px-6 py-4 border border-gray-100 rounded-2xl text-center min-w-[120px] shadow-sm">
      <div
        className={`text-3xl font-black ${colors[color] || "text-gray-900"}`}
      >
        {value}
      </div>
      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
        {label}
      </div>
    </div>
  );
}
