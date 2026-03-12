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
  Info,
  X,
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

  const projectPoints = Math.min(projectsCount, 4) * 1;
  const internshipPoints = Math.min(internshipsCount, 2) * 2;
  const certificationPoints = Math.min(certificationsCount, 5) * 1;
  const weightedExperienceUnits =
    projectPoints + internshipPoints + certificationPoints;
  const maxExperienceUnits = 4 + 4 + 5;
  const experienceScore = Math.round(
    clamp((weightedExperienceUnits / maxExperienceUnits) * 25, 0, 25),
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
  const [showReadinessInfo, setShowReadinessInfo] = useState(false);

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

  const chartMinCgpa =
    chartAcademicData.length > 0
      ? Math.max(
          0,
          Math.min(...chartAcademicData.map((record) => record.cgpa || 0)) - 1,
        )
      : 0;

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

  const academicContribution = readiness?.academicScore || 0;
  const technicalContribution = readiness?.technicalScore || 0;
  const projectUnits = Math.min(readiness?.breakdown?.projects || 0, 4) * 1;
  const internshipUnits =
    Math.min(readiness?.breakdown?.internships || 0, 2) * 2;
  const certificationUnits =
    Math.min(readiness?.breakdown?.certifications || 0, 5) * 1;
  const totalExperienceUnits =
    projectUnits + internshipUnits + certificationUnits;
  const extracurricularContribution = readiness?.extracurricularScore || 0;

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
            {/* ── Placement Readiness Score Banner ── */}
            <div className="mb-6 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 shadow-sm p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Circular score */}
                  <div className="relative flex items-center justify-center w-20 h-20 shrink-0">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="#fde68a"
                        strokeWidth="8"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 34}
                        strokeDashoffset={
                          2 *
                          Math.PI *
                          34 *
                          (1 - (readiness?.overallScore || 0) / 100)
                        }
                        style={{ transition: "stroke-dashoffset 1s ease" }}
                      />
                    </svg>
                    <span className="absolute text-lg font-black text-amber-700">
                      {readiness?.overallScore || 0}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                        Placement Readiness Score
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowReadinessInfo(true)}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-amber-300 bg-white text-amber-700 transition-colors hover:bg-amber-100"
                        aria-label="How placement readiness score is calculated"
                        title="How this score is calculated"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">
                      {readiness?.overallScore || 0}
                      <span className="text-base font-medium text-slate-400">
                        /100
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Calculated from academic, technical, experience &amp;
                      extra-curricular data
                    </p>
                  </div>
                </div>
                {/* Component bars */}
                <div className="flex flex-wrap gap-4 text-xs">
                  {[
                    {
                      label: "Academic",
                      value: readiness?.academicScore || 0,
                      max: 30,
                      color: "bg-blue-400",
                    },
                    {
                      label: "Technical",
                      value: readiness?.technicalScore || 0,
                      max: 35,
                      color: "bg-violet-400",
                    },
                    {
                      label: "Experience",
                      value: readiness?.experienceScore || 0,
                      max: 25,
                      color: "bg-emerald-400",
                    },
                    {
                      label: "Extra-curr",
                      value: readiness?.extracurricularScore || 0,
                      max: 10,
                      color: "bg-pink-400",
                    },
                  ].map(({ label, value, max, color }) => (
                    <div key={label} className="flex flex-col gap-1 w-28">
                      <div className="flex justify-between text-[11px] text-slate-600 font-medium">
                        <span>{label}</span>
                        <span>
                          {value}/{max}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-amber-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{
                            width: `${Math.round((value / max) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleRecalculate}
                  disabled={recalculating}
                  className="shrink-0 flex items-center gap-1.5 text-xs font-semibold border border-amber-300 bg-white text-amber-700 px-3 py-2 rounded-lg hover:bg-amber-50 disabled:opacity-60 transition-colors"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${recalculating ? "animate-spin" : ""}`}
                  />
                  Recalculate
                </button>
              </div>
            </div>

            {showReadinessInfo && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
                <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                        Placement Readiness
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">
                        How your score is calculated
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        This score is personalized using your current dashboard
                        data.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowReadinessInfo(false)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
                      aria-label="Close placement readiness info"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-blue-900">
                            Academic
                          </p>
                          <span className="text-sm font-bold text-blue-700">
                            {academicContribution}/30
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-blue-800">
                          Formula:{" "}
                          <span className="font-medium">(CGPA / 10) × 30</span>
                        </p>
                        <p className="mt-1 text-xs text-blue-700">
                          Your CGPA:{" "}
                          {Number(readiness?.breakdown?.cgpa || 0).toFixed(2)}
                        </p>
                      </div>

                      <div className="rounded-xl border border-violet-100 bg-violet-50 p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-violet-900">
                            Technical
                          </p>
                          <span className="text-sm font-bold text-violet-700">
                            {technicalContribution}/35
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-violet-800">
                          Formula:{" "}
                          <span className="font-medium">
                            (Average skill proficiency / 100) × 35
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-violet-700">
                          Technical skills counted:{" "}
                          {readiness?.breakdown?.technicalSkillsCount || 0}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-emerald-900">
                            Experience
                          </p>
                          <span className="text-sm font-bold text-emerald-700">
                            {readiness?.experienceScore || 0}/25
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-emerald-800">
                          Weighting used:{" "}
                          <span className="font-medium">
                            Projects = 1, Internships = 2, Certifications = 1
                          </span>
                        </p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs text-emerald-800">
                          <div className="rounded-lg border border-emerald-200 bg-white/70 px-3 py-2">
                            Projects: {readiness?.breakdown?.projects || 0}
                            <div className="text-emerald-600">
                              Units = min(count, 4) × 1 = {projectUnits}
                            </div>
                          </div>
                          <div className="rounded-lg border border-emerald-200 bg-white/70 px-3 py-2">
                            Internships:{" "}
                            {readiness?.breakdown?.internships || 0}
                            <div className="text-emerald-600">
                              Units = min(count, 2) × 2 = {internshipUnits}
                            </div>
                          </div>
                          <div className="rounded-lg border border-emerald-200 bg-white/70 px-3 py-2">
                            Certifications:{" "}
                            {readiness?.breakdown?.certifications || 0}
                            <div className="text-emerald-600">
                              Units = min(count, 5) × 1 = {certificationUnits}
                            </div>
                          </div>
                        </div>
                        <p className="mt-3 text-xs text-emerald-700">
                          Total experience units = {totalExperienceUnits} out of
                          13, then scaled to 25.
                        </p>
                      </div>

                      <div className="rounded-xl border border-pink-100 bg-pink-50 p-4 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-pink-900">
                            Extra-curricular
                          </p>
                          <span className="text-sm font-bold text-pink-700">
                            {extracurricularContribution}/10
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-pink-800">
                          Based on activities, hackathons, and publications with
                          capped contribution.
                        </p>
                        <p className="mt-1 text-xs text-pink-700">
                          Activities: {readiness?.breakdown?.activities || 0} |
                          Hackathons: {readiness?.breakdown?.hackathons || 0} |
                          Publications:{" "}
                          {readiness?.breakdown?.publications || 0}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">
                          Final Score
                        </p>
                        <span className="text-lg font-black text-slate-900">
                          {readiness?.overallScore || 0}/100
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">
                        {academicContribution} + {technicalContribution} +{" "}
                        {readiness?.experienceScore || 0} +{" "}
                        {extracurricularContribution} ={" "}
                        {readiness?.overallScore || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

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
                      <YAxis domain={[chartMinCgpa, 10]} stroke="#888" />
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
