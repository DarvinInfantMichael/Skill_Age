import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  Target, TrendingUp, BookOpen, Code2, Briefcase, Award, Users, ChevronRight,
  RefreshCw, AlertCircle, CheckCircle, Info, ArrowRight,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { profileService } from "../../../services";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

const scoreLabel = (score) => {
  if (score >= 80) return { text: "Excellent", color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" };
  if (score >= 60) return { text: "Good", color: "text-blue-600", bg: "bg-blue-50 border-blue-200" };
  if (score >= 40) return { text: "Average", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" };
  return { text: "Needs Work", color: "text-red-600", bg: "bg-red-50 border-red-200" };
};

function ScoreRing({ score, size = 120 }) {
  const r = 46;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  const { text, color } = scoreLabel(score);
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f5f9" strokeWidth="10" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={score >= 80 ? "#10b981" : score >= 60 ? "#3b82f6" : score >= 40 ? "#f59e0b" : "#ef4444"}
          strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className={`text-2xl font-black ${color}`}>{score}</p>
        <p className="text-[10px] text-slate-400 font-medium">{text}</p>
      </div>
    </div>
  );
}

function ComponentBar({ label, value, max, color, icon: Icon }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color.bg}`}>
        <Icon className={`w-4 h-4 ${color.text}`} />
      </div>
      <div className="flex-1">
        <div className="flex justify-between text-xs mb-1">
          <span className="font-medium text-slate-700">{label}</span>
          <span className="text-slate-500">{value}/{max}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${color.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <span className={`text-xs font-bold w-10 text-right ${color.text}`}>{pct}%</span>
    </div>
  );
}

function ActionCard({ priority, title, description, action, path, navigate }) {
  const colors = {
    high: "border-red-200 bg-red-50",
    medium: "border-amber-200 bg-amber-50",
    low: "border-blue-200 bg-blue-50",
  };
  const badges = {
    high: "bg-red-100 text-red-700",
    medium: "bg-amber-100 text-amber-700",
    low: "bg-blue-100 text-blue-700",
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[priority]}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${badges[priority]}`}>
          {priority}
        </span>
      </div>
      <p className="text-xs text-slate-600 mb-3">{description}</p>
      {path && (
        <button
          onClick={() => navigate(path)}
          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
        >
          {action} <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

export default function PlacementReadiness() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await profileService.getMe();
      setProfile(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="student" menuItems={studentMenuItems} />
        <div className="dashboard-content flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading readiness data…</p>
          </div>
        </div>
      </div>
    );
  }

  const r = profile?.placementReadiness ?? {};
  const score = r.overallScore ?? 0;
  const { text: labelText, bg: labelBg, color: labelColor } = scoreLabel(score);

  const radarData = [
    { subject: "Academic", value: r.academicScore ?? 0, max: 30 },
    { subject: "Technical", value: r.technicalScore ?? 0, max: 35 },
    { subject: "Experience", value: r.experienceScore ?? 0, max: 25 },
    { subject: "Extra-curr", value: r.extracurricularScore ?? 0, max: 10 },
  ];

  const barData = [
    { name: "CGPA", value: Math.round(((r.breakdown?.cgpa ?? 0) / 10) * 100) },
    { name: "Skills", value: Math.min(100, (r.breakdown?.skills ?? 0) * 7) },
    { name: "Projects", value: Math.min(100, (r.breakdown?.projects ?? 0) * 20) },
    { name: "Internships", value: Math.min(100, (r.breakdown?.internships ?? 0) * 33) },
    { name: "Certs", value: Math.min(100, (r.breakdown?.certifications ?? 0) * 20) },
    { name: "Hackathons", value: Math.min(100, (r.breakdown?.hackathons ?? 0) * 33) },
  ];

  // Generate improvement actions
  const actions = [];
  if ((r.breakdown?.cgpa ?? 0) < 7.5) {
    actions.push({ priority: "high", title: "Improve CGPA", description: "Your CGPA is below 7.5. Focus on clearing backlogs and improving semester performance.", action: "View Academics", path: "/dashboard/student/academics" });
  }
  if ((r.breakdown?.projects ?? 0) < 3) {
    actions.push({ priority: "high", title: "Build More Projects", description: `You have ${r.breakdown?.projects ?? 0} project(s). Aim for at least 3 strong projects with GitHub links.`, action: "Add Projects", path: "/dashboard/student/skills" });
  }
  if ((r.breakdown?.internships ?? 0) < 1) {
    actions.push({ priority: "high", title: "Get Internship Experience", description: "No internships recorded. Practical experience significantly boosts placement chances.", action: "Add Internship", path: "/dashboard/student/profile" });
  }
  if ((r.breakdown?.skills ?? 0) < 8) {
    actions.push({ priority: "medium", title: "Add More Skills", description: `You have ${r.breakdown?.skills ?? 0} skill(s). Add at least 8–10 relevant technical skills.`, action: "Add Skills", path: "/dashboard/student/skills" });
  }
  if ((r.breakdown?.certifications ?? 0) < 2) {
    actions.push({ priority: "medium", title: "Earn Certifications", description: "Add online certifications from Coursera, Udemy, or AWS to validate your skills.", action: "Add Certifications", path: "/dashboard/student/courses" });
  }
  if ((r.breakdown?.hackathons ?? 0) < 1) {
    actions.push({ priority: "low", title: "Participate in Hackathons", description: "Hackathon participation shows initiative and problem-solving ability.", action: "Add Hackathon", path: "/dashboard/student/profile" });
  }
  if (!profile?.resume?.url) {
    actions.push({ priority: "high", title: "Upload Your Resume", description: "No resume uploaded. Recruiters need your resume to evaluate your profile.", action: "Upload Resume", path: "/dashboard/student/resume" });
  }
  if (score >= 80 && actions.length === 0) {
    actions.push({ priority: "low", title: "Maintain Your Momentum", description: "Your profile is strong. Focus on mock interviews and role-specific preparation.", action: "Explore Roadmaps", path: "/dashboard/student/roadmaps" });
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Placement Readiness</h1>
            <p className="text-sm text-slate-400">AI-computed score based on your complete profile</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 text-xs font-semibold border border-gray-200 bg-white text-slate-600 px-3 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Recalculate
          </button>
        </div>

        {/* Score Banner */}
        <div className={`rounded-2xl border p-6 mb-6 ${labelBg}`}>
          <div className="flex flex-wrap items-center gap-6">
            <ScoreRing score={score} size={120} />
            <div className="flex-1">
              <p className={`text-3xl font-black ${labelColor}`}>{score}<span className="text-base font-medium text-slate-400">/100</span></p>
              <p className={`text-sm font-semibold ${labelColor} mb-1`}>{labelText}</p>
              <p className="text-sm text-slate-600 max-w-md">
                {score >= 80
                  ? "You're well-prepared for campus placements. Keep maintaining your profile."
                  : score >= 60
                  ? "Good progress! Focus on the improvement actions below to reach the next level."
                  : score >= 40
                  ? "You're on the right track. Address the high-priority actions to improve significantly."
                  : "Your profile needs attention. Start with the high-priority actions below."}
              </p>
              {r.lastUpdated && (
                <p className="text-xs text-slate-400 mt-2">Last updated: {new Date(r.lastUpdated).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        </div>

        {/* Component Scores */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Score Breakdown</h3>
            <div className="space-y-4">
              <ComponentBar label="Academic (30%)" value={r.academicScore ?? 0} max={30} icon={BookOpen}
                color={{ text: "text-blue-600", bg: "bg-blue-50", bar: "bg-blue-500" }} />
              <ComponentBar label="Technical (35%)" value={r.technicalScore ?? 0} max={35} icon={Code2}
                color={{ text: "text-violet-600", bg: "bg-violet-50", bar: "bg-violet-500" }} />
              <ComponentBar label="Experience (25%)" value={r.experienceScore ?? 0} max={25} icon={Briefcase}
                color={{ text: "text-emerald-600", bg: "bg-emerald-50", bar: "bg-emerald-500" }} />
              <ComponentBar label="Extra-curricular (10%)" value={r.extracurricularScore ?? 0} max={10} icon={Award}
                color={{ text: "text-pink-600", bg: "bg-pink-50", bar: "bg-pink-500" }} />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Radar View</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#64748b" }} />
                <PolarRadiusAxis angle={30} domain={[0, 35]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profile Stats */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Profile Metrics</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-4">
            {[
              { label: "CGPA", value: (r.breakdown?.cgpa ?? 0).toFixed(1) },
              { label: "Skills", value: r.breakdown?.skills ?? 0 },
              { label: "Projects", value: r.breakdown?.projects ?? 0 },
              { label: "Internships", value: r.breakdown?.internships ?? 0 },
              { label: "Certifications", value: r.breakdown?.certifications ?? 0 },
              { label: "Hackathons", value: r.breakdown?.hackathons ?? 0 },
            ].map(({ label, value }) => (
              <div key={label} className="text-center bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                <p className="text-lg font-bold text-slate-800">{value}</p>
                <p className="text-[10px] text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Improvement Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-semibold text-slate-800">Improvement Actions</h3>
            <span className="text-xs text-slate-400 ml-auto">{actions.length} action{actions.length !== 1 ? "s" : ""}</span>
          </div>
          {actions.length === 0 ? (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              <p className="text-sm text-emerald-700">Your profile is complete and strong. Keep it updated!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {actions.map((a, i) => (
                <ActionCard key={i} {...a} navigate={navigate} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
