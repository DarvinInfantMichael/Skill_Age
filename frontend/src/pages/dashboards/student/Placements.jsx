import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  Building2,
  MapPin,
  DollarSign,
  Calendar,
  Clock,
  Users,
  TrendingUp,
  CheckCircle,
  XCircle,
  Search,
} from "lucide-react";
import { placementService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";

export default function Placements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchPlacements();
  }, []);

  const fetchPlacements = async () => {
    try {
      setLoading(true);
      const res = await placementService.getAll();
      setPlacements(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (id) => {
    try {
      await placementService.apply(id);
      setSuccess("Applied successfully!");
      fetchPlacements();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredPlacements = placements.filter((p) => {
    const matchSearch =
      p.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const openCount = placements.filter((p) => p.status === "open").length;
  const appliedCount = placements.filter((p) =>
    ["applied", "shortlisted"].includes(p.status),
  ).length;
  const selectedCount = placements.filter(
    (p) => p.status === "selected",
  ).length;

  const statusColors = {
    open: "bg-green-100 text-green-700",
    upcoming: "bg-blue-100 text-blue-700",
    applied: "bg-yellow-100 text-yellow-700",
    shortlisted: "bg-purple-100 text-purple-700",
    interview: "bg-orange-100 text-orange-700",
    selected: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Placement Opportunities 💼
          </h1>
          <p className="text-gray-600">Browse and apply for placement drives</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading placements...</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-green-100 text-sm">Open Drives</span>
                  <Briefcase className="w-5 h-5 text-green-200" />
                </div>
                <div className="text-4xl font-bold">{openCount}</div>
              </div>
              <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-blue-100 text-sm">Applied</span>
                  <Clock className="w-5 h-5 text-blue-200" />
                </div>
                <div className="text-4xl font-bold">{appliedCount}</div>
              </div>
              <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-100 text-sm">Selected</span>
                  <CheckCircle className="w-5 h-5 text-purple-200" />
                </div>
                <div className="text-4xl font-bold">{selectedCount}</div>
              </div>
              <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-orange-100 text-sm">Total Drives</span>
                  <Building2 className="w-5 h-5 text-orange-200" />
                </div>
                <div className="text-4xl font-bold">{placements.length}</div>
              </div>
            </div>

            {/* Filters */}
            <div className="card mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search companies or roles..."
                    className="form-input pl-10 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  className="form-input w-auto"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="applied">Applied</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="selected">Selected</option>
                </select>
              </div>
            </div>

            {/* Placement Cards */}
            <div className="space-y-4">
              {filteredPlacements.map((placement) => (
                <div
                  key={placement._id}
                  className="card hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                          {placement.company[0]}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">
                            {placement.company}
                          </h3>
                          <p className="text-gray-600">{placement.role}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[placement.status] || "bg-gray-100 text-gray-700"}`}
                      >
                        {placement.status}
                      </span>
                      {placement.status === "open" && (
                        <button
                          onClick={() => handleApply(placement._id)}
                          className="btn btn-primary text-sm"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4">
                    {placement.description}
                  </p>

                  <div className="grid md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{placement.location || "Remote"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span>{placement.salary || "Not disclosed"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {placement.driveDate
                          ? new Date(placement.driveDate).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )
                          : "TBD"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Briefcase className="w-4 h-4" />
                      <span className="capitalize">
                        {placement.type || "full-time"}
                      </span>
                    </div>
                  </div>

                  {placement.requirements &&
                    placement.requirements.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {placement.requirements.map((req, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                          >
                            {req}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>

            {filteredPlacements.length === 0 && (
              <div className="card text-center py-12">
                <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  No placements match your filters
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
