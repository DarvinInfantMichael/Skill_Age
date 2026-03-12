import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Building2,
  MapPin,
  DollarSign,
  Calendar,
  Clock,
  Users,
  Star,
  Briefcase,
  Award,
  CheckCircle,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  Send,
  ExternalLink,
  Code,
  BookOpen,
  TrendingUp,
  MessageSquare,
  FileText,
  AlertCircle,
  Target,
  GraduationCap,
} from "lucide-react";
import { placementDriveService } from "../../../services";
import ReviewFormModal from "../../../components/placement/ReviewFormModal";
import ExperienceFormModal from "../../../components/placement/ExperienceFormModal";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { studentMenuItems } from "../../../constants/studentMenu";

export default function DriveDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [drive, setDrive] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [userApplication, setUserApplication] = useState(null);
  const [activeTab, setActiveTab] = useState("details");

  // Application modal
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [applying, setApplying] = useState(false);

  // Review/Experience modals
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [actionError, setActionError] = useState("");

  const currentUserId = (() => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      return userData?._id || null;
    } catch {
      return null;
    }
  })();

  const fetchDriveDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await placementDriveService.getDriveDetails(id);
      setDrive(response.data.data.drive);
      setReviews(response.data.data.reviews);
      setExperiences(response.data.data.experiences);
      setUserApplication(response.data.data.userApplication);
    } catch (error) {
      console.error("Failed to fetch drive details:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDriveDetails();
  }, [fetchDriveDetails]);

  const handleApply = async () => {
    try {
      setApplying(true);
      setActionError("");
      await placementDriveService.applyToDrive(id, { coverLetter, resumeUrl });
      alert("Application submitted successfully!");
      setShowApplyModal(false);
      fetchDriveDetails();
    } catch (error) {
      const message = error.response?.data?.message || "Failed to apply";
      setActionError(message);
      alert(message);
    } finally {
      setApplying(false);
    }
  };

  const handleMarkHelpful = async (type, itemId, helpful) => {
    try {
      if (type === "review") {
        await placementDriveService.markReviewHelpful(itemId, helpful);
      } else {
        await placementDriveService.markExperienceHelpful(itemId, helpful);
      }
      fetchDriveDetails();
    } catch (error) {
      console.error("Failed to mark helpful:", error);
    }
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
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="student" menuItems={studentMenuItems} />
        <div className="dashboard-content">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">
              Loading drive details…
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!drive) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="student" menuItems={studentMenuItems} />
        <div className="dashboard-content">
          <div className="text-center py-12">
            <Building2 className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700 mb-4">
              Drive not found
            </p>
            <button
              onClick={() => navigate("/dashboard/student/placements")}
              className="btn btn-primary"
            >
              Back to Drives
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "details", label: "Job Details", icon: FileText },
    { id: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
    {
      id: "experiences",
      label: `Experiences (${experiences.length})`,
      icon: MessageSquare,
    },
  ];

  const hasReviewed =
    !!currentUserId &&
    reviews.some(
      (review) => String(review.student?._id) === String(currentUserId),
    );
  const hasSharedExperience =
    !!currentUserId &&
    experiences.some(
      (experience) => String(experience.student?._id) === String(currentUserId),
    );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Back Button */}
        <button
          onClick={() => navigate("/dashboard/student/placements")}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Drives
        </button>

        {/* Header Card */}
        <div className="card mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-semibold shrink-0">
                {drive.companyName.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 mb-0.5">
                  {drive.companyName}
                </h1>
                <p className="text-sm text-slate-500 mb-3">{drive.jobTitle}</p>

                <div className="flex flex-wrap gap-3">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {drive.jobType}
                  </span>
                  {drive.workMode && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                      {drive.workMode}
                    </span>
                  )}
                  {drive.industry && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                      {drive.industry}
                    </span>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="flex items-center gap-6 mt-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {drive.stats?.totalApplications || 0} applicants
                  </div>
                  {drive.stats?.averageRating > 0 && (
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {drive.stats.averageRating.toFixed(1)} (
                      {drive.stats.totalReviews})
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Deadline:{" "}
                    {new Date(drive.applicationDeadline).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <div className="text-right">
              {userApplication ? (
                <div className="text-center">
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg mb-2 ${
                      userApplication.status === "Selected"
                        ? "bg-green-100 text-green-700"
                        : userApplication.status === "Rejected"
                          ? "bg-red-100 text-red-700"
                          : userApplication.status === "Shortlisted"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {userApplication.status === "Selected" && (
                      <CheckCircle className="w-5 h-5" />
                    )}
                    {userApplication.status === "Rejected" && (
                      <XCircle className="w-5 h-5" />
                    )}
                    {userApplication.status === "Shortlisted" && (
                      <Award className="w-5 h-5" />
                    )}
                    {!["Selected", "Rejected", "Shortlisted"].includes(
                      userApplication.status,
                    ) && <Clock className="w-5 h-5" />}
                    <span className="font-semibold">
                      {userApplication.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Applied on{" "}
                    {new Date(userApplication.appliedAt).toLocaleDateString()}
                  </p>
                  {userApplication.status === "Applied" && (
                    <button className="text-xs text-blue-600 hover:text-blue-700 mt-2">
                      Track Application
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowApplyModal(true)}
                  className="btn btn-primary btn-lg"
                  disabled={new Date() > new Date(drive.applicationDeadline)}
                >
                  {new Date() > new Date(drive.applicationDeadline)
                    ? "Deadline Passed"
                    : "Apply Now"}
                </button>
              )}
              <p
                className={`text-sm mt-2 ${
                  getDaysLeft(drive.applicationDeadline) === "Today"
                    ? "text-red-600 font-semibold"
                    : parseInt(getDaysLeft(drive.applicationDeadline)) <= 3
                      ? "text-orange-600 font-medium"
                      : "text-gray-600"
                }`}
              >
                {getDaysLeft(drive.applicationDeadline)}
              </p>
            </div>
          </div>
        </div>

        {actionError && (
          <div className="card mb-6 bg-red-50 border-red-200 text-red-800">
            {actionError}
          </div>
        )}

        {/* Salary & Location Card */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {drive.salary && (
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Salary Range</p>
                  <p className="text-xl font-bold text-gray-900">
                    {drive.salary.currency} {drive.salary.min?.toLocaleString()}{" "}
                    - {drive.salary.max?.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {drive.locations && drive.locations.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {drive.locations.join(", ")}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-slate-800 text-white"
                    : "bg-white border border-gray-200 text-slate-600 hover:bg-gray-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === "details" && <DetailsTab drive={drive} />}
        {activeTab === "reviews" && (
          <ReviewsTab
            reviews={reviews}
            userApplication={userApplication}
            hasReviewed={hasReviewed}
            onAddReview={() => {
              if (hasReviewed) {
                setActionError("You have already reviewed this company.");
                return;
              }
              setActionError("");
              setShowReviewModal(true);
            }}
            onMarkHelpful={handleMarkHelpful}
          />
        )}
        {activeTab === "experiences" && (
          <ExperiencesTab
            experiences={experiences}
            userApplication={userApplication}
            hasSharedExperience={hasSharedExperience}
            onAddExperience={() => {
              if (hasSharedExperience) {
                setActionError(
                  "You have already shared an interview experience for this drive.",
                );
                return;
              }
              setActionError("");
              setShowExperienceModal(true);
            }}
            onMarkHelpful={handleMarkHelpful}
          />
        )}
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-2xl font-bold mb-4">
              Apply to {drive.companyName}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Cover Letter
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Why do you want to work at this company?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Resume URL (Optional)
                </label>
                <input
                  type="url"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://drive.google.com/..."
                />
                <p className="text-xs text-gray-600 mt-1">
                  Your profile data will be automatically sent
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="btn btn-primary flex-1"
                >
                  {applying ? "Submitting..." : "Submit Application"}
                </button>
                <button
                  onClick={() => setShowApplyModal(false)}
                  disabled={applying}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <ReviewFormModal
          driveId={id}
          companyName={drive.companyName}
          onClose={() => setShowReviewModal(false)}
          onSuccess={fetchDriveDetails}
        />
      )}

      {/* Experience Modal */}
      {showExperienceModal && (
        <ExperienceFormModal
          driveId={id}
          companyName={drive.companyName}
          onClose={() => setShowExperienceModal(false)}
          onSuccess={fetchDriveDetails}
        />
      )}
    </div>
  );
}

// Details Tab Component
function DetailsTab({ drive }) {
  return (
    <div className="space-y-6">
      {/* Job Description */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4">Job Description</h3>
        <p className="text-gray-700 whitespace-pre-line">
          {drive.jobDescription}
        </p>
      </div>

      {/* Eligibility */}
      {drive.eligibilityCriteria && (
        <div className="card">
          <h3 className="text-xl font-bold mb-4">Eligibility Criteria</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {drive.eligibilityCriteria.minCGPA > 0 && (
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Minimum CGPA</p>
                  <p className="font-bold text-blue-900">
                    {drive.eligibilityCriteria.minCGPA}
                  </p>
                </div>
              </div>
            )}
            {drive.eligibilityCriteria.maxBacklogs !== undefined && (
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Maximum Backlogs</p>
                  <p className="font-bold text-green-900">
                    {drive.eligibilityCriteria.maxBacklogs}
                  </p>
                </div>
              </div>
            )}
            {drive.eligibilityCriteria.allowedBranches &&
              drive.eligibilityCriteria.allowedBranches.length > 0 && (
                <div className="col-span-2">
                  <p className="text-sm text-gray-600 mb-2">Allowed Branches</p>
                  <div className="flex flex-wrap gap-2">
                    {drive.eligibilityCriteria.allowedBranches.map((branch) => (
                      <span
                        key={branch}
                        className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                      >
                        {branch}
                      </span>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>
      )}

      {/* Selection Process */}
      {drive.selectionRounds && drive.selectionRounds.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-bold mb-4">Selection Process</h3>
          <div className="space-y-3">
            {drive.selectionRounds.map((round, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">{round.name}</h4>
                  {round.description && (
                    <p className="text-sm text-gray-600">{round.description}</p>
                  )}
                  {round.duration && (
                    <p className="text-xs text-gray-500 mt-1">
                      Duration: {round.duration}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Benefits */}
      {drive.benefits && drive.benefits.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-bold mb-4">Benefits & Perks</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {drive.benefits.map((benefit, idx) => (
              <div key={idx} className="flex items-center gap-2 text-gray-700">
                <CheckCircle className="w-5 h-5 text-green-600" />
                {benefit}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Reviews Tab Component
function ReviewsTab({
  reviews,
  userApplication,
  hasReviewed,
  onAddReview,
  onMarkHelpful,
}) {
  const hasApplied = !!userApplication;

  return (
    <div className="space-y-6">
      {hasApplied && !hasReviewed && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">
                Share Your Review
              </h4>
              <p className="text-sm text-blue-700">
                Help others by sharing your experience with this company
              </p>
            </div>
            <button onClick={onAddReview} className="btn btn-primary">
              Write Review
            </button>
          </div>
        </div>
      )}

      {hasApplied && hasReviewed && (
        <div className="card bg-green-50 border-green-200">
          <p className="text-sm text-green-800">
            You have already submitted a review for this company.
          </p>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="card text-center py-12">
          <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">No reviews yet</h3>
          <p className="text-gray-600">Be the first to review this company!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < review.ratings.overall
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-bold text-lg">
                      {review.ratings.overall.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {review.student.firstName} {review.student.lastName} •{" "}
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {review.isVerified && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                    Verified
                  </span>
                )}
              </div>

              {review.title && (
                <h4 className="font-semibold mb-2">{review.title}</h4>
              )}

              {review.pros && (
                <div className="mb-3">
                  <p className="text-sm font-semibold text-green-700 mb-1">
                    Pros
                  </p>
                  <p className="text-sm text-gray-700">{review.pros}</p>
                </div>
              )}

              {review.cons && (
                <div className="mb-3">
                  <p className="text-sm font-semibold text-red-700 mb-1">
                    Cons
                  </p>
                  <p className="text-sm text-gray-700">{review.cons}</p>
                </div>
              )}

              <div className="flex items-center gap-4 pt-3 border-t text-sm">
                <button
                  onClick={() => onMarkHelpful("review", review._id, true)}
                  className="flex items-center gap-1 text-gray-600 hover:text-green-600"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({review.helpfulCount})
                </button>
                <button
                  onClick={() => onMarkHelpful("review", review._id, false)}
                  className="flex items-center gap-1 text-gray-600 hover:text-red-600"
                >
                  <ThumbsDown className="w-4 h-4" />
                  Not Helpful ({review.notHelpfulCount})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Experiences Tab Component
function ExperiencesTab({
  experiences,
  userApplication,
  hasSharedExperience,
  onAddExperience,
  onMarkHelpful,
}) {
  const hasApplied = !!userApplication;

  return (
    <div className="space-y-6">
      {hasApplied && !hasSharedExperience && (
        <div className="card bg-purple-50 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-purple-900 mb-1">
                Share Interview Experience
              </h4>
              <p className="text-sm text-purple-700">
                Help future candidates by sharing questions and tips
              </p>
            </div>
            <button onClick={onAddExperience} className="btn btn-primary">
              Add Experience
            </button>
          </div>
        </div>
      )}

      {hasApplied && hasSharedExperience && (
        <div className="card bg-green-50 border-green-200">
          <p className="text-sm text-green-800">
            You have already shared your interview experience for this drive.
          </p>
        </div>
      )}

      {experiences.length === 0 ? (
        <div className="card text-center py-12">
          <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">No experiences shared yet</h3>
          <p className="text-gray-600">
            Be the first to share your interview experience!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <div key={exp._id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-bold text-lg mb-1">{exp.jobRole}</h4>
                  <p className="text-sm text-gray-600">
                    {exp.anonymous
                      ? "Anonymous"
                      : `${exp.student.firstName} ${exp.student.lastName}`}{" "}
                    •{new Date(exp.createdAt).toLocaleDateString()} •
                    <span
                      className={`ml-2 font-medium ${
                        exp.overallExperience === "Positive"
                          ? "text-green-600"
                          : exp.overallExperience === "Negative"
                            ? "text-red-600"
                            : "text-gray-600"
                      }`}
                    >
                      {exp.overallExperience} Experience
                    </span>
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    exp.result === "Selected"
                      ? "bg-green-100 text-green-700"
                      : exp.result === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {exp.result}
                </span>
              </div>

              {exp.rounds && exp.rounds.length > 0 && (
                <div className="mb-4">
                  <h5 className="font-semibold mb-3">Interview Rounds</h5>
                  <div className="space-y-3">
                    {exp.rounds.map((round, idx) => (
                      <div
                        key={idx}
                        className="border-l-4 border-blue-500 pl-4 py-2"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">
                            {round.roundName}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded">
                            {round.roundType}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded ${
                              round.difficulty === "Hard"
                                ? "bg-red-100 text-red-700"
                                : round.difficulty === "Medium"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-green-100 text-green-700"
                            }`}
                          >
                            {round.difficulty}
                          </span>
                        </div>
                        {round.description && (
                          <p className="text-sm text-gray-700 mb-2">
                            {round.description}
                          </p>
                        )}

                        {round.questions && round.questions.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {round.questions.map((q, qIdx) => (
                              <div
                                key={qIdx}
                                className="text-sm bg-gray-50 p-2 rounded"
                              >
                                <p className="font-medium text-gray-900">
                                  Q: {q.question}
                                </p>
                                {q.topic && (
                                  <p className="text-xs text-gray-600 mt-1">
                                    Topic: {q.topic}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {exp.preparationTips && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-semibold text-blue-900 mb-1">
                    💡 Preparation Tips
                  </p>
                  <p className="text-sm text-blue-800">{exp.preparationTips}</p>
                </div>
              )}

              <div className="flex items-center gap-4 pt-3 border-t text-sm">
                <button
                  onClick={() => onMarkHelpful("experience", exp._id, true)}
                  className="flex items-center gap-1 text-gray-600 hover:text-green-600"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({exp.helpfulCount})
                </button>
                <button
                  onClick={() => onMarkHelpful("experience", exp._id, false)}
                  className="flex items-center gap-1 text-gray-600 hover:text-red-600"
                >
                  <ThumbsDown className="w-4 h-4" />
                  Not Helpful ({exp.notHelpfulCount})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
