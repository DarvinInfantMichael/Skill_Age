import { useState, useEffect, useContext } from "react";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import StatCard from "../../components/dashboard/StatCard";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  TrendingUp,
  Target,
  FileText,
  Star,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Map,
} from "lucide-react";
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
} from "../../services";

export default function StudentDashboard() {
  const { user } = useContext(AuthContext);
  const [academicData, setAcademicData] = useState([]);
  const [skillsData, setSkillsData] = useState([]);
  const [placementDrives, setPlacementDrives] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/student" },
    {
      icon: BookOpen,
      label: "Academics",
      path: "/dashboard/student/academics",
    },
    {
      icon: Award,
      label: "Skills & Projects",
      path: "/dashboard/student/skills",
    },
    { icon: FileText, label: "Resume", path: "/dashboard/student/resume" },
    {
      icon: Briefcase,
      label: "Placements",
      path: "/dashboard/student/placements",
    },
    { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/student/assistant",
    },
    { icon: Settings, label: "Settings", path: "/dashboard/student/settings" },
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [acadRes, skillRes, drivesRes, assignRes, readinessRes] =
        await Promise.all([
          academicService.getAll().catch(() => ({ data: { data: [] } })),
          skillService.getAll().catch(() => ({ data: { data: [] } })),
          placementDriveService
            .getDrives()
            .catch(() => ({ data: { data: [] } })),
          assignmentService.getAll().catch(() => ({ data: { data: [] } })),
          profileService
            .getReadinessScore()
            .catch(() => ({ data: { data: null } })),
        ]);

      setAcademicData(acadRes.data.data || []);
      setSkillsData(skillRes.data.data || []);
      setPlacementDrives(drivesRes.data.data || []);
      setAssignments(assignRes.data.data || []);
      setReadiness(readinessRes.data.data || null);
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const chartAcademicData = academicData.map((r) => ({
    semester: `Sem ${r.semester}`,
    cgpa: r.cgpa,
  }));

  const chartSkillsData = skillsData
    .filter((s) => s.category !== "soft")
    .slice(0, 6)
    .map((s) => ({
      skill: s.name,
      score: s.proficiency,
    }));

  const softSkills = skillsData.filter((s) => s.category === "soft");
  const technicalSkills = skillsData.filter((s) => s.category !== "soft");

  const radarData = readiness
    ? [
        { subject: "Academic", A: readiness.academicScore || 0 },
        { subject: "Technical", A: readiness.technicalScore || 0 },
        { subject: "Experience", A: readiness.experienceScore || 0 },
        { subject: "Extra-curr", A: readiness.extracurricularScore || 0 },
      ]
    : [
        {
          subject: "Technical",
          A:
            technicalSkills.length > 0
              ? Math.round(
                  technicalSkills.reduce((a, b) => a + b.proficiency, 0) /
                    technicalSkills.length,
                )
              : 0,
        },
        {
          subject: "Soft Skills",
          A:
            softSkills.length > 0
              ? Math.round(
                  softSkills.reduce((a, b) => a + b.proficiency, 0) /
                    softSkills.length,
                )
              : 0,
        },
        { subject: "Projects", A: 0 },
        { subject: "Certifications", A: 0 },
        { subject: "Experience", A: 0 },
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

  // AI recommendations (static for prototype)
  const recommendations = [
    {
      title: "Improve Data Structures Skills",
      text: "Based on your recent performance, we recommend focusing on advanced tree algorithms.",
      color: "blue",
    },
    {
      title: "Add Cloud Certifications",
      text: "Companies in your target list prefer candidates with AWS or Azure certifications.",
      color: "green",
    },
    {
      title: "Update Resume Projects Section",
      text: "Add your recent hackathon project to increase your resume score by 8 points.",
      color: "purple",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {user?.firstName || "Student"}! 👋
          </h1>
          <p className="text-gray-600">
            Here's your academic and placement overview
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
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
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold">Academic Performance</h3>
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
                <h3 className="text-xl font-bold mb-4">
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
                  onClick={() =>
                    (window.location.href = "/dashboard/student/placements")
                  }
                  className="btn btn-secondary w-full mt-4 justify-center text-sm"
                >
                  View All Placements
                </button>
              </div>
            </div>

            {/* Skills & Achievements */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              {/* Skills Overview */}
              <div className="card">
                <h3 className="text-xl font-bold mb-6">Skills Overview</h3>
                {chartSkillsData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={chartSkillsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="skill" stroke="#888" />
                      <YAxis domain={[0, 100]} stroke="#888" />
                      <Tooltip />
                      <Bar
                        dataKey="score"
                        fill="#8b5cf6"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Target className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No skills added yet</p>
                  </div>
                )}
              </div>

              {/* Placement Readiness Radar */}
              <div className="card">
                <h3 className="text-xl font-bold mb-4">Placement Readiness</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="subject" stroke="#888" />
                    <PolarRadiusAxis domain={[0, 100]} stroke="#888" />
                    <Radar
                      name="Score"
                      dataKey="A"
                      stroke="#f59e0b"
                      fill="#f59e0b"
                      fillOpacity={0.6}
                    />
                  </RadarChart>
                </ResponsiveContainer>
                <div className="mt-4 text-center">
                  <div className="text-3xl font-bold text-orange-600">
                    {readiness?.overallScore ??
                      (radarData.length > 0
                        ? Math.round(
                            radarData.reduce((a, b) => a + b.A, 0) /
                              radarData.length,
                          )
                        : 0)}
                    %
                  </div>
                  <p className="text-sm text-gray-600">Overall Readiness</p>
                </div>
              </div>
            </div>

            {/* AI Recommendations */}
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold">AI Recommendations</h3>
              </div>
              <div className="space-y-3">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className={`p-4 bg-${rec.color}-50 border-l-4 border-${rec.color}-600 rounded`}
                  >
                    <h4 className={`font-semibold text-${rec.color}-900 mb-1`}>
                      {rec.title}
                    </h4>
                    <p className={`text-sm text-${rec.color}-800`}>
                      {rec.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* AI Chatbot Widget */}
        <button className="fixed bottom-6 right-6 w-14 h-14 gradient-primary rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform">
          <MessageSquare className="w-6 h-6 text-white" />
        </button>
      </div>
    </div>
  );
}
