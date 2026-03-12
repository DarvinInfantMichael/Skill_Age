import { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import StatCard from "../../components/dashboard/StatCard";
import {
  TrendingUp,
  Target,
  Star,
  RefreshCw,
  Bot,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Briefcase,
  FileText,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { studentMenuItems } from "../../constants/studentMenu";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { AuthContext } from "../../context/AuthContext";
import {
  academicService,
  skillService,
  assignmentService,
  placementDriveService,
  profileService,
  aiService,
} from "../../services";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getFallbackRecommendations = (scoreData) => {
  const tips = [];

  if ((scoreData.academicScore || 0) < 18) {
    tips.push({
      title: "Strengthen Academic Consistency",
      text: "Improve semester performance and clear pending backlogs to increase your academic component.",
    });
  }

  if ((scoreData.technicalScore || 0) < 22) {
    tips.push({
      title: "Increase Technical Depth",
      text: "Add more core technical skills and improve proficiency in high-demand areas for placements.",
    });
  }

  if ((scoreData.breakdown?.projects || 0) < 3) {
    tips.push({
      title: "Build More Projects",
      text: "Complete at least 3 strong projects with clear impact and modern tech stack.",
    });
  }

  if ((scoreData.breakdown?.internships || 0) < 1) {
    tips.push({
      title: "Add Internship Experience",
      text: "Practical internship exposure significantly improves your interview readiness.",
    });
  }

  if ((scoreData.breakdown?.certifications || 0) < 2) {
    tips.push({
      title: "Earn Relevant Certifications",
      text: "Add role-aligned certifications to validate your technical and domain skills.",
    });
  }

  if (tips.length === 0) {
    tips.push({
      title: "Maintain Your Momentum",
      text: "Your profile is strong. Focus now on mock interviews and role-specific prep to maximize conversions.",
    });
  }

  return tips.slice(0, 4);
};

const normalizeAiRecommendations = (payload) => {
  const raw = payload?.data?.data ?? payload?.data ?? payload;

  if (!raw) return [];

  if (Array.isArray(raw)) {
    return raw
      .map((item, index) => {
        if (typeof item === "string") {
          return {
            title: `AI Suggestion ${index + 1}`,
            text: item,
          };
        }

        return {
          title:
            item.title ||
            item.heading ||
            item.label ||
            `AI Suggestion ${index + 1}`,
          text: item.text || item.description || item.recommendation || "",
        };
      })
      .filter((item) => item.text);
  }

  if (Array.isArray(raw.recommendations)) {
    return raw.recommendations
      .map((item, index) => ({
        title:
          item.title ||
          item.heading ||
          item.label ||
          `AI Suggestion ${index + 1}`,
        text: item.text || item.description || item.recommendation || "",
      }))
      .filter((item) => item.text);
  }

  return [];
};

const calculateReadinessFromData = (academicData, skillsData, profileData) => {
  const latestAcademic =
    academicData.length > 0 ? academicData[academicData.length - 1] : null;
  const cgpa = latestAcademic?.cgpa || 0;

  const technicalSkills = (skillsData || []).filter(
    (s) => s.category !== "soft",
  );
  const technicalAvg = technicalSkills.length
    ? technicalSkills.reduce((sum, s) => sum + (s.proficiency || 0), 0) /
      technicalSkills.length
    : 0;

  const projectsCount = profileData?.projects?.length || 0;
  const internshipsCount = profileData?.internships?.length || 0;
  const certificationsCount = profileData?.certifications?.length || 0;
  const hackathonsCount = profileData?.hackathons?.length || 0;
  const activitiesCount = profileData?.activities?.length || 0;
  const publicationsCount = profileData?.publications?.length || 0;

  const academicScore = Math.round(clamp((cgpa / 10) * 30, 0, 30));
  const technicalScore = Math.round(clamp((technicalAvg / 100) * 35, 0, 35));

  const projectPoints = Math.min(projectsCount, 4) * 2.5;
  const internshipPoints = Math.min(internshipsCount, 2) * 5;
  const certificationPoints = Math.min(certificationsCount, 5) * 1.5;
  const experienceScore = Math.round(
    clamp(projectPoints + internshipPoints + certificationPoints, 0, 25),
  );

  const extracurricularScore = Math.round(
    clamp(
      Math.min(activitiesCount, 4) * 1.5 +
        Math.min(hackathonsCount, 3) * 1.5 +
        Math.min(publicationsCount, 2) * 1,
      0,
      10,
    ),
  );

  const overallScore = clamp(
    academicScore + technicalScore + experienceScore + extracurricularScore,
    0,
    100,
  );

  return {
    overallScore,
    academicScore,
    technicalScore,
    experienceScore,
    extracurricularScore,
    breakdown: {
      cgpa,
      technicalSkillsCount: technicalSkills.length,
      projects: projectsCount,
      internships: internshipsCount,
      certifications: certificationsCount,
      hackathons: hackathonsCount,
      activities: activitiesCount,
      publications: publicationsCount,
    },
  };
};

export default function StudentDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [academicData, setAcademicData] = useState([]);
  const [skillsData, setSkillsData] = useState([]);
  const [placementDrives, setPlacementDrives] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [recalculating, setRecalculating] = useState(false);
  const [refreshingAi, setRefreshingAi] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(
    async ({ refreshAi = false } = {}) => {
      try {
        setLoading(true);
        const [
          acadRes,
          skillRes,
          drivesRes,
          assignRes,
          readinessRes,
          profileRes,
        ] = await Promise.all([
          academicService.getAll().catch(() => ({ data: { data: [] } })),
          skillService.getAll().catch(() => ({ data: { data: [] } })),
          placementDriveService
            .getDrives()
            .catch(() => ({ data: { data: [] } })),
          assignmentService.getAll().catch(() => ({ data: { data: [] } })),
          profileService
            .getReadinessScore()
            .catch(() => ({ data: { data: null } })),
          profileService.getMe().catch(() => ({ data: { data: null } })),
        ]);

        const nextAcademic = acadRes.data.data || [];
        const nextSkills = skillRes.data.data || [];
        const nextProfile = profileRes.data.data || null;

        setAcademicData(nextAcademic);
        setSkillsData(nextSkills);
        setPlacementDrives(drivesRes.data.data || []);
        setAssignments(assignRes.data.data || []);

        const calculatedReadiness = calculateReadinessFromData(
          nextAcademic,
          nextSkills,
          nextProfile,
        );
        setReadiness(calculatedReadiness);

        const fallbackRecommendations =
          getFallbackRecommendations(calculatedReadiness);

        if (refreshAi && (user?._id || user?.id)) {
          const aiRes = await aiService
            .getRecommendations(user?._id || user?.id)
            .catch(() => null);
          const aiRecommendations = normalizeAiRecommendations(aiRes);
          setRecommendations(
            aiRecommendations.length > 0
              ? aiRecommendations.slice(0, 4)
              : fallbackRecommendations,
          );
        } else {
          setRecommendations(fallbackRecommendations);
        }

        if (readinessRes?.data?.data && import.meta.env.DEV) {
          console.debug(
            "Readiness API response (reference):",
            readinessRes.data.data,
          );
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    },
    [user?._id, user?.id],
  );

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRecalculate = async () => {
    try {
      setRecalculating(true);
      await fetchDashboardData();
    } finally {
      setRecalculating(false);
    }
  };

  const handleRefreshAI = async () => {
    try {
      setRefreshingAi(true);
      await fetchDashboardData({ refreshAi: true });
    } finally {
      setRefreshingAi(false);
    }
  };

  // Prepare chart data
  const chartAcademicData = academicData.map((r) => ({
    semester: `Sem ${r.semester}`,
    cgpa: r.cgpa,
  }));

  const radarData = [
    { subject: "Academic", A: readiness?.academicScore || 0 },
    { subject: "Technical", A: readiness?.technicalScore || 0 },
    { subject: "Experience", A: readiness?.experienceScore || 0 },
    { subject: "Extra-curr", A: readiness?.extracurricularScore || 0 },
  ];

  const latestCgpa =
    academicData.length > 0 ? academicData[academicData.length - 1].cgpa : "-";
  const totalSkills = skillsData.length;
  const openPlacements = placementDrives.filter((drive) => {
    const deadline = new Date(drive.applicationDeadline);
    return drive.status === "Active" && deadline >= new Date();
  }).length;
  const pendingAssignments = assignments.filter(
    (a) => a.status === "active",
  ).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Welcome back, {user?.firstName || "Student"}
          </h1>
          <p className="text-sm text-slate-400">
            Here's your academic and placement overview
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent"></div>
            <p className="mt-3 text-sm text-slate-400">Loading dashboard…</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Current CGPA"
                value={latestCgpa}
                icon={TrendingUp}
                color="blue"
                trend={
                  academicData.length >= 2
                    ? {
                        positive: true,
                        value: `+${(academicData[academicData.length - 1].cgpa - academicData[academicData.length - 2].cgpa).toFixed(1)} from last sem`,
                      }
                    : null
                }
              />
              <StatCard
                title="Skills Tracked"
                value={totalSkills}
                icon={Target}
                color="green"
              />
              <StatCard
                title="Open Placements"
                value={openPlacements}
                icon={Briefcase}
                color="purple"
              />
              <StatCard
                title="Active Assignments"
                value={pendingAssignments}
                icon={FileText}
                color="orange"
              />
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-6 mb-8">
              {/* Academic Performance Chart */}
              <div className="lg:col-span-2 card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Academic Performance
                  </h3>
                </div>
                {chartAcademicData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartAcademicData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="semester" stroke="#888" />
                      <YAxis domain={[0, 10]} stroke="#888" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="cgpa"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{ fill: "#3b82f6", r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No academic records yet</p>
                  </div>
                )}
              </div>

              {/* Recent Placements */}
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Placement Opportunities
                </h3>
                <div className="space-y-3">
                  {placementDrives.slice(0, 3).map((p, index) => (
                    <div
                      key={p._id || index}
                      className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-2 ${
                          p.hasApplied
                            ? "bg-blue-500"
                            : p.status === "Active"
                              ? "bg-green-500"
                              : "bg-yellow-500"
                        }`}
                      ></div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">
                          {p.companyName} - {p.jobTitle}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${
                              p.hasApplied
                                ? "bg-blue-100 text-blue-700"
                                : p.status === "Active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {p.hasApplied
                              ? p.applicationStatus || "Applied"
                              : p.status}
                          </span>
                          {p.salary?.currency && (
                            <span className="ml-1">
                              • {p.salary.currency}{" "}
                              {p.salary.min?.toLocaleString?.() || "-"}-
                              {p.salary.max?.toLocaleString?.() || "-"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {placementDrives.length === 0 && (
                    <p className="text-gray-500 text-sm text-center py-4">
                      No placements available yet
                    </p>
                  )}
                </div>
                <button
                  onClick={() => navigate("/dashboard/student/placements")}
                  className="btn btn-secondary w-full mt-4 justify-center text-sm"
                >
                  View All Placements
                </button>
              </div>
            </div>

            {/* Readiness section */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Placement Readiness
                  </h3>
                  <button
                    onClick={handleRecalculate}
                    disabled={recalculating}
                    className="btn btn-secondary text-xs px-3 py-1.5"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${recalculating ? "animate-spin" : ""}`}
                    />
                    Recalculate
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="rounded-lg border border-amber-100 bg-amber-50 p-4">
                    <p className="text-xs text-slate-500">Overall Score</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">
                      {readiness?.overallScore || 0}%
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Calculated from academic, technical, experience, and
                      extracurricular data.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500">Components</div>
                    <div className="text-sm text-slate-700">
                      Academic: {readiness?.academicScore || 0}/30
                    </div>
                    <div className="text-sm text-slate-700">
                      Technical: {readiness?.technicalScore || 0}/35
                    </div>
                    <div className="text-sm text-slate-700">
                      Experience: {readiness?.experienceScore || 0}/25
                    </div>
                    <div className="text-sm text-slate-700">
                      Extra-curricular: {readiness?.extracurricularScore || 0}
                      /10
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" stroke="#888" />
                      <PolarRadiusAxis domain={[0, 35]} stroke="#888" />
                      <Radar
                        name="Score"
                        dataKey="A"
                        stroke="#f59e0b"
                        fill="#f59e0b"
                        fillOpacity={0.55}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  How Percentage Is Calculated
                </h3>
                <div className="space-y-3 text-sm text-slate-600">
                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <p className="font-medium text-slate-700 mb-1">
                      Academic (max 30)
                    </p>
                    <p>Uses latest CGPA: (CGPA / 10) × 30</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Current CGPA:{" "}
                      {readiness?.breakdown?.cgpa?.toFixed?.(2) || "0.00"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <p className="font-medium text-slate-700 mb-1">
                      Technical (max 35)
                    </p>
                    <p>
                      Average proficiency of non-soft skills: (avg / 100) × 35
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Technical skills counted:{" "}
                      {readiness?.breakdown?.technicalSkillsCount || 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <p className="font-medium text-slate-700 mb-1">
                      Experience (max 25)
                    </p>
                    <p>
                      Projects + internships + certifications (capped by weight)
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Projects: {readiness?.breakdown?.projects || 0},
                      Internships: {readiness?.breakdown?.internships || 0},
                      Certifications:{" "}
                      {readiness?.breakdown?.certifications || 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <p className="font-medium text-slate-700 mb-1">
                      Extra-curricular (max 10)
                    </p>
                    <p>
                      Activities + hackathons + publications with capped
                      contribution
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Activities: {readiness?.breakdown?.activities || 0},
                      Hackathons: {readiness?.breakdown?.hackathons || 0},
                      Publications: {readiness?.breakdown?.publications || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Recommendations */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold">
                    Recommendations To Improve
                  </h3>
                </div>
                <button
                  onClick={handleRefreshAI}
                  disabled={refreshingAi}
                  className="btn btn-primary text-xs px-3 py-1.5"
                >
                  <Bot className="w-3.5 h-3.5" />
                  {refreshingAi ? "Refreshing..." : "Refresh with AI"}
                </button>
              </div>
              <div className="space-y-3">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded"
                  >
                    <h4 className="font-semibold text-indigo-900 mb-1">
                      {rec.title}
                    </h4>
                    <p className="text-sm text-indigo-800">{rec.text}</p>
                  </div>
                ))}
                {recommendations.length === 0 && (
                  <p className="text-sm text-slate-500">
                    No recommendations available right now. Click "Refresh with
                    AI" to generate suggestions.
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {/* AI Chatbot Widget */}
        <button
          onClick={() => navigate("/dashboard/student/ai-assistant")}
          className="fixed bottom-6 right-6 w-14 h-14 gradient-primary rounded-full shadow-xl flex items-center justify-center hover:shadow-2xl transition-shadow"
        >
          <MessageSquare className="w-6 h-6 text-white" />
        </button>
      </div>
    </div>
  );
}
