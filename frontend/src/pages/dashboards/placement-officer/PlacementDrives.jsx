import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Plus,
  Users,
  Calendar,
  BarChart2,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  ArrowRight,
  LayoutDashboard,
  Building2,
  Settings,
  MessageSquare,
} from "lucide-react";
import { placementDriveService } from "../../../services";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import CreateDriveModal from "./CreateDriveModal";
import ReviewCampusRequestModal from "./ReviewCampusRequestModal";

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

export default function InstitutionPlacementDashboard() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState("drives"); // 'drives' or 'requests'
  const [campusRequests, setCampusRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchDrives();
    fetchCampusRequests();
  }, []);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const response = await placementDriveService.getInstitutionDrives();
      setDrives(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch drives:", error);
      setDrives([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCampusRequests = async () => {
    try {
      const response = await placementDriveService.getCampusDriveRequests();
      setCampusRequests(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch campus requests:", error);
      setCampusRequests([]);
    }
  };

  const filteredDrives = (drives || []).filter((drive) => {
    const companyName = drive.companyName || "";
    const jobTitle = drive.jobTitle || "";
    const matchesSearch =
      companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jobTitle.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterStatus === "all") return matchesSearch;
    return matchesSearch && drive.status === filterStatus;
  });

  const getStats = () => {
    const active = drives.filter((d) => d.status === "Active").length;
    const totalApps = drives.reduce(
      (sum, d) => sum + (d.stats?.totalApplications || 0),
      0,
    );
    const selected = drives.reduce(
      (sum, d) => sum + (d.stats?.selected || 0),
      0,
    );

    return { active, totalApps, selected };
  };

  const stats = getStats();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Placement Drives
            </h1>
            <p className="text-sm text-slate-400">
              Manage all placement activities and applications
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create New Drive
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-12">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 font-medium">
              Loading placement drives...
            </p>
          </div>
        ) : (
          <>
            <div className="flex border-b border-gray-200 mb-6 gap-6">
              <button
                className={`pb-3 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === "drives"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
                onClick={() => setActiveTab("drives")}
              >
                Institution Drives
              </button>
              <button
                className={`pb-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
                  activeTab === "requests"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
                onClick={() => setActiveTab("requests")}
              >
                Recruiter Requests
                {campusRequests.filter(r => r.approvalStatus === "pending").length > 0 && (
                  <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {campusRequests.filter(r => r.approvalStatus === "pending").length}
                  </span>
                )}
              </button>
            </div>

            {activeTab === "drives" && (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatsCard
                icon={Briefcase}
                label="Active Drives"
                value={stats.active}
                color="blue"
              />
              <StatsCard
                icon={Users}
                label="Total Applications"
                value={stats.totalApps}
                color="purple"
              />
              <StatsCard
                icon={CheckCircle}
                label="Students Placed"
                value={stats.selected}
                color="green"
              />
            </div>

            {/* Filters */}
            <div className="card mb-6 shadow-sm border-gray-100">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search drives..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="Closed">Closed</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Drives List */}
            <div className="space-y-4">
              {filteredDrives.map((drive) => (
                <div
                  key={drive._id}
                  className="card hover:shadow-lg transition-all border-l-4 border-l-blue-500"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 flex items-center justify-center text-xl font-bold text-blue-600 shadow-sm">
                        {(drive.companyName || "??")
                          .substring(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-xl text-gray-900">
                          {drive.companyName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-gray-600 font-medium">
                            {drive.jobTitle}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              drive.status === "Active"
                                ? "bg-green-100 text-green-700"
                                : drive.status === "Draft"
                                  ? "bg-gray-100 text-gray-600"
                                  : "bg-red-100 text-red-700"
                            }`}
                          >
                            {drive.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 md:gap-10">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                          Applications
                        </p>
                        <p className="font-bold text-lg text-gray-800">
                          {drive.stats?.totalApplications || 0}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                          Selected
                        </p>
                        <p className="font-bold text-lg text-green-600">
                          {drive.stats?.selected || 0}
                        </p>
                      </div>
                      <div className="text-center hidden sm:block">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                          Deadline
                        </p>
                        <p className="font-semibold text-gray-800">
                          {drive.applicationDeadline
                            ? new Date(
                                drive.applicationDeadline,
                              ).toLocaleDateString()
                            : "-"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            navigate(
                              `/dashboard/placement-officer/drives/${drive._id}`,
                            )
                          }
                          className="btn btn-secondary py-2 px-4 text-sm"
                        >
                          Details
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredDrives.length === 0 && (
                <div className="card text-center py-16 bg-white border-dashed border-2">
                  <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-400">
                    No drives found
                  </h3>
                  <p className="text-gray-400">
                    Try adjusting your search or create a new drive
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "requests" && (
          <div className="space-y-4">
            {campusRequests.length === 0 ? (
              <div className="card text-center py-16 bg-white border-dashed border-2">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-400">
                  No requests found
                </h3>
                <p className="text-gray-400">
                  You have no campus drive requests from recruiters.
                </p>
              </div>
            ) : (
              campusRequests.map((req) => (
                <div
                  key={req._id}
                  className="card hover:shadow-lg transition-all border-l-4 border-l-purple-500"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 flex items-center justify-center text-xl font-bold text-purple-600 shadow-sm">
                        {(req.companyName || "??")
                          .substring(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-xl text-gray-900">
                          {req.companyName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-gray-600 font-medium">
                            {req.jobTitle}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="text-sm text-gray-500">
                            By Recruiter: {req.recruiter?.firstName} {req.recruiter?.lastName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                          req.approvalStatus === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : req.approvalStatus === "approved"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {req.approvalStatus.toUpperCase()}
                      </span>
                      
                      {req.approvalStatus === "pending" && (
                        <button
                          onClick={() => setSelectedRequest(req)}
                          className="btn btn-primary py-2 px-4 text-sm bg-purple-600 hover:bg-purple-700 text-white"
                        >
                          Review Request
                        </button>
                      )}
                      
                      {req.approvalStatus !== "pending" && (
                         <button
                         onClick={() => navigate(`/dashboard/placement-officer/drives/${req._id}`)}
                         className="btn btn-secondary py-2 px-4 text-sm"
                       >
                         View Details
                       </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        </>
      )}

      {/* Modals */}
      {showCreateModal && (
          <CreateDriveModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              fetchDrives();
              setShowCreateModal(false);
            }}
          />
        )}

        {selectedRequest && (
          <ReviewCampusRequestModal
            drive={selectedRequest}
            onClose={() => setSelectedRequest(null)}
            onSuccess={() => {
              fetchCampusRequests();
              fetchDrives(); // Also refresh drives as it might be added
              setSelectedRequest(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

function StatsCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: "bg-blue-100",
    green: "bg-emerald-100",
    purple: "bg-purple-100",
  };

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div
          className={`w-10 h-10 rounded-lg ${colors[color]} flex items-center justify-center`}
        >
          <Icon className="w-5 h-5 text-slate-600" />
        </div>
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
      </div>
    </div>
  );
}
