import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  User,
  GraduationCap,
  BookOpen,
  Code,
  Briefcase,
  FolderGit2,
  Trophy,
  Award,
  Target,
  Linkedin,
  Github,
  Globe,
  Mail,
  Phone,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { recruiterService } from "../../../services/recruiterService";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function PublicStudentProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await recruiterService.viewTalentProfile(id);
        setProfile(res.data.data);
      } catch (err) {
        setError("Failed to load profile");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  if (loading) return <div className="p-8 text-center">Loading profile...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!profile) return <div className="p-8 text-center">Profile not found</div>;

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "skills", label: "Skills", icon: Award },
    { id: "projects", label: "Projects", icon: Code },
    { id: "academic", label: "Academic", icon: GraduationCap },
    { id: "placements", label: "Placements", icon: Briefcase },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <Link
        to="/dashboard/recruiter/talent"
        className="flex items-center gap-2 text-gray-600 mb-6 hover:text-blue-600"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Talent Pool
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
              {profile.student?.firstName?.[0]}
              {profile.student?.lastName?.[0]}
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {profile.student?.firstName} {profile.student?.lastName}
              </h1>
              <p className="text-gray-600 text-lg">{profile.student?.email}</p>
              <div className="flex gap-4 mt-3">
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Linkedin className="w-4 h-4" /> LinkedIn
                  </a>
                )}
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gray-700 hover:underline flex items-center gap-1"
                  >
                    <Github className="w-4 h-4" /> GitHub
                  </a>
                )}
                {profile.portfolioUrl && (
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-600 hover:underline flex items-center gap-1"
                  >
                    <Globe className="w-4 h-4" /> Portfolio
                  </a>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Readiness Score</div>
            <div
              className={`text-4xl font-bold ${getScoreColor(profile.placementReadiness?.overallScore || 0)}`}
            >
              {profile.placementReadiness?.overallScore || 0}%
            </div>
          </div>
        </div>
        {profile.bio && (
          <p className="mt-6 text-gray-700 max-w-3xl">{profile.bio}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border p-6 min-h-[400px]">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Current Placement Banner */}
            {profile.currentPlacement?.isPlaced && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <p className="font-bold text-green-700">Currently Placed</p>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-xl text-gray-900">
                      {profile.currentPlacement.companyName}
                    </p>
                    <p className="text-gray-700 font-medium">
                      {profile.currentPlacement.designation}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {profile.currentPlacement.location} •{" "}
                      {profile.currentPlacement.employmentMode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Package</p>
                    <p className="text-2xl font-bold text-green-600">
                      {profile.currentPlacement.ctc}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-bold text-lg mb-4">Academic Summary</h3>
                <div className="space-y-4">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Department</span>
                    <span className="font-medium">
                      {profile.student?.department || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">CGPA</span>
                    <span className="font-medium">
                      {profile.overallCGPA?.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Total Backlogs</span>
                    <span className="font-medium text-red-500">
                      {profile.totalBacklogs || 0}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-lg mb-4">Top Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {(profile.skills || []).slice(0, 10).map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "skills" && (
          <div>
            <h3 className="font-bold text-lg mb-6">Technical Skills</h3>
            <div className="flex flex-wrap gap-3">
              {(profile.skills || []).map((skill, i) => (
                <div
                  key={i}
                  className="px-4 py-2 bg-gray-50 border rounded-lg flex items-center gap-2"
                >
                  <span className="font-medium">{skill.name}</span>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full ${idx < skill.proficiency ? "bg-blue-600" : "bg-gray-300"}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="space-y-6">
            <h3 className="font-bold text-lg mb-4">Projects</h3>
            {(profile.projects || []).map((project, i) => (
              <div
                key={i}
                className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-lg">{project.title}</h4>
                  <div className="flex gap-3 text-sm">
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        className="text-blue-600 hover:underline"
                      >
                        GitHub
                      </a>
                    )}
                    {project.liveLink && (
                      <a
                        href={project.liveLink}
                        className="text-blue-600 hover:underline"
                      >
                        Live
                      </a>
                    )}
                  </div>
                </div>
                <p className="text-gray-600 mt-2">{project.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(project.techStack || []).map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {(!profile.projects || profile.projects.length === 0) && (
              <p className="text-gray-500">No projects listed.</p>
            )}
          </div>
        )}

        {activeTab === "academic" && (
          <div>
            <h3 className="font-bold text-lg mb-4">Academic History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3">Semester</th>
                    <th className="p-3">SGPA</th>
                    <th className="p-3">Attendance</th>
                    <th className="p-3">Backlogs</th>
                  </tr>
                </thead>
                <tbody>
                  {(profile.semesters || [])
                    .sort((a, b) => a.semester - b.semester)
                    .map((sem, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-3 font-medium">
                          Semester {sem.semester}
                        </td>
                        <td className="p-3">{sem.sgpa}</td>
                        <td className="p-3">{sem.attendance}%</td>
                        <td className="p-3 text-red-500">{sem.backlogs}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "placements" && (
          <div className="space-y-6">
            {/* Current Placement Status */}
            {profile.currentPlacement?.isPlaced && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <p className="font-bold text-green-700">Currently Placed</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Company</p>
                    <p className="font-bold text-lg">
                      {profile.currentPlacement.companyName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Designation</p>
                    <p className="font-bold text-lg">
                      {profile.currentPlacement.designation}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Package (CTC)</p>
                    <p className="font-bold text-green-600 text-xl">
                      {profile.currentPlacement.ctc}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-medium">
                      {profile.currentPlacement.location} (
                      {profile.currentPlacement.employmentMode})
                    </p>
                  </div>
                </div>
              </div>
            )}

            <h3 className="font-bold text-lg mb-4">Application History</h3>

            {!profile.jobApplications ||
            profile.jobApplications.length === 0 ? (
              <div className="text-center py-8 card">
                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">
                  No application history available
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {profile.jobApplications.map((app, idx) => {
                  const getStatusColor = (status) => {
                    const colors = {
                      "Offer Received": "bg-green-100 text-green-700",
                      "Offer Accepted": "bg-green-100 text-green-700",
                      Shortlisted: "bg-blue-100 text-blue-700",
                      "Interview Scheduled": "bg-purple-100 text-purple-700",
                      "Under Review": "bg-yellow-100 text-yellow-700",
                      Rejected: "bg-red-100 text-red-700",
                      Withdrawn: "bg-gray-100 text-gray-700",
                    };
                    return colors[status] || "bg-gray-100 text-gray-700";
                  };
                  const colorClasses = getStatusColor(app.applicationStatus);

                  return (
                    <div
                      key={idx}
                      className="card hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-bold text-lg">
                              {app.companyName}
                            </h4>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${colorClasses}`}
                            >
                              {app.applicationStatus}
                            </span>
                          </div>
                          <p className="text-gray-700 font-medium">
                            {app.jobTitle}
                          </p>
                        </div>
                        {app.offerDetails?.offered && (
                          <Trophy className="w-6 h-6 text-yellow-500" />
                        )}
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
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
                              Interview Progress:
                            </p>
                            <div className="space-y-1">
                              {app.interviewRounds.map((round, i) => (
                                <div
                                  key={i}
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
                                  <span className="text-gray-400">•</span>
                                  <span>{round.status}</span>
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
                            Offer Received
                          </p>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-600">CTC</p>
                              <p className="font-bold text-green-600">
                                {app.offerDetails.ctc}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Status</p>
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
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
