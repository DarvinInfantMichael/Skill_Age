import { useState, useEffect } from "react";
import Pagination, { paginate } from "../../../components/common/Pagination";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  AlertCircle,
  MapPin,
  DollarSign,
  Eye,
  Star,
  MessageSquare,
} from "lucide-react";
import { placementDriveService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import ReviewFormModal from "../../../components/placement/ReviewFormModal";
import ExperienceFormModal from "../../../components/placement/ExperienceFormModal";

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [appPage, setAppPage] = useState(1);

  // Review / Experience modals
  const [reviewModal, setReviewModal] = useState(null); // { driveId, companyName }
  const [experienceModal, setExperienceModal] = useState(null);

  useEffect(() => {
    setAppPage(1);
  }, [filterStatus]);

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
  const { slice: appSlice, totalPages: appTotalPages } = paginate(
    filteredApplications,
    appPage,
    5,
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            My Applications
          </h1>
          <p className="text-sm text-slate-400">
            Track all your placement applications in one place
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="card">
            <span className="text-xs text-slate-400">Total Applied</span>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {loading ? "-" : stats.total}
            </div>
          </div>
          <div className="card">
            <span className="text-xs text-slate-400">Selected</span>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {loading ? "-" : stats.selected}
            </div>
          </div>
          <div className="card">
            <span className="text-xs text-slate-400">Shortlisted</span>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {loading ? "-" : stats.shortlisted}
            </div>
          </div>
          <div className="card">
            <span className="text-xs text-slate-400">Pending</span>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {loading ? "-" : stats.pending}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading applications…</p>
          </div>
        ) : (
          <>
            {/* Filter Tabs */}
            <div className="flex gap-2 mb-5 overflow-x-auto">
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
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-medium transition-colors ${
                    filterStatus === status
                      ? "bg-slate-800 text-white"
                      : "bg-white border border-gray-200 text-slate-600 hover:bg-gray-50"
                  }`}
                >
                  {status === "all" ? "All" : status}
                  {status !== "all" && (
                    <span className="ml-1.5 opacity-60">
                      ({applications.filter((a) => a.status === status).length})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Applications List */}
            {filteredApplications.length === 0 ? (
              <div className="card text-center py-10">
                <Briefcase className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-700 mb-1">
                  No applications found
                </p>
                <p className="text-xs text-slate-400 mb-4">
                  {filterStatus === "all"
                    ? "You haven't applied to any placement drives yet"
                    : `No applications with status: ${filterStatus}`}
                </p>
                <button
                  onClick={() => navigate("/dashboard/student/placements")}
                  className="btn btn-primary text-xs"
                >
                  Browse Placement Drives
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {appSlice.map((app) => {
                    const statusConfig = getStatusConfig(app.status);
                    const StatusIcon = statusConfig.icon;
                    const drive = app.placementDrive;
                    // Students who attended (shortlisted/selected/rejected after rounds) can review
                    const canReview = ["Shortlisted", "Selected", "Rejected"].includes(app.status);

                    return (
                      <div
                        key={app._id}
                        className="card hover:shadow-xl transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-semibold shrink-0">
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
                                {drive.locations &&
                                  drive.locations.length > 0 && (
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
                              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium ${statusConfig.bg} ${statusConfig.text} mb-2`}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              <span>{app.status}</span>
                            </div>
                            <p className="text-xs text-gray-600">
                              Applied{" "}
                              {new Date(app.appliedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Interview Rounds Progress */}
                        {app.rounds && app.rounds.length > 0 && (
                          <div className="border-t pt-4 mb-4">
                            <p className="text-sm font-semibold mb-3">
                              Interview Rounds
                            </p>
                            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                              {app.rounds.map((round, idx) => (
                                <div key={idx} className="flex items-center shrink-0">
                                  <div
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-medium ${
                                      round.status === "Cleared"
                                        ? "bg-green-100 text-green-700"
                                        : round.status === "Rejected"
                                          ? "bg-red-100 text-red-700"
                                          : round.status === "Completed"
                                            ? "bg-blue-100 text-blue-700"
                                            : round.status === "Scheduled"
                                              ? "bg-yellow-100 text-yellow-700"
                                              : "bg-gray-100 text-gray-600"
                                    }`}
                                  >
                                    {round.status === "Cleared" && (
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    )}
                                    {round.status === "Rejected" && (
                                      <XCircle className="w-3.5 h-3.5" />
                                    )}
                                    {(round.status === "Pending" || round.status === "Scheduled") && (
                                      <Clock className="w-3.5 h-3.5" />
                                    )}
                                    {round.roundName}
                                    {round.score != null && (
                                      <span className="ml-1 opacity-70">({round.score})</span>
                                    )}
                                  </div>
                                  {idx < app.rounds.length - 1 && (
                                    <div className="w-6 h-0.5 bg-gray-300 mx-1"></div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Offer Details */}
                        {app.offerDetails?.offered && (
                          <div className="border-t pt-4 mb-4">
                            <div className="p-3 bg-green-50 border border-green-100 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <Award className="w-4 h-4 text-green-600" />
                                <p className="text-sm font-semibold text-green-900">
                                  Offer Received
                                </p>
                              </div>
                              {app.offerDetails.salary && (
                                <p className="text-sm text-green-800 mb-1">
                                  Package: {drive.salary?.currency}{" "}
                                  {app.offerDetails.salary.toLocaleString()}
                                  /year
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
                        <div className="flex items-center justify-between pt-4 border-t gap-3 flex-wrap">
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
                          <div className="flex items-center gap-2 flex-wrap">
                            {canReview && (
                              <>
                                <button
                                  onClick={() =>
                                    setReviewModal({
                                      driveId: drive._id,
                                      companyName: drive.companyName,
                                    })
                                  }
                                  className="btn btn-secondary flex items-center gap-1.5 text-xs"
                                >
                                  <Star className="w-3.5 h-3.5" />
                                  Write Review
                                </button>
                                <button
                                  onClick={() =>
                                    setExperienceModal({
                                      driveId: drive._id,
                                      companyName: drive.companyName,
                                    })
                                  }
                                  className="btn btn-secondary flex items-center gap-1.5 text-xs"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  Share Experience
                                </button>
                              </>
                            )}
                            <button
                              onClick={() =>
                                navigate(
                                  `/dashboard/student/placements/${drive._id}`,
                                )
                              }
                              className="btn btn-secondary flex items-center gap-2"
                            >
                              <Eye className="w-4 h-4" />
                              View Drive
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Pagination
                  page={appPage}
                  totalPages={appTotalPages}
                  onPage={setAppPage}
                />
              </>
            )}
          </>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <ReviewFormModal
          driveId={reviewModal.driveId}
          companyName={reviewModal.companyName}
          onClose={() => setReviewModal(null)}
          onSuccess={() => {
            setReviewModal(null);
            fetchApplications();
          }}
        />
      )}

      {/* Experience Modal */}
      {experienceModal && (
        <ExperienceFormModal
          driveId={experienceModal.driveId}
          companyName={experienceModal.companyName}
          onClose={() => setExperienceModal(null)}
          onSuccess={() => {
            setExperienceModal(null);
            fetchApplications();
          }}
        />
      )}
    </div>
  );
}
