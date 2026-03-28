import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  Code2,
  ExternalLink,
  Target,
  TrendingUp,
  Zap,
  Award,
  Plus,
  Check,
  X,
  Pencil,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { profileService, integrationService } from "../../../services";

const PLATFORMS = [
  {
    id: "leetcode",
    name: "LeetCode",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: "🟡",
    url: "https://leetcode.com",
    placeholder: "https://leetcode.com/username",
  },
  {
    id: "hackerrank",
    name: "HackerRank",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    icon: "🟢",
    url: "https://hackerrank.com",
    placeholder: "https://hackerrank.com/profile/username",
  },
  {
    id: "codechef",
    name: "CodeChef",
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
    icon: "🍴",
    url: "https://codechef.com",
    placeholder: "https://codechef.com/users/username",
  },
  {
    id: "codeforces",
    name: "Codeforces",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    icon: "🔵",
    url: "https://codeforces.com",
    placeholder: "https://codeforces.com/profile/username",
  },
  {
    id: "github",
    name: "GitHub",
    color: "text-slate-800",
    bg: "bg-slate-50",
    border: "border-slate-200",
    icon: "⚫",
    url: "https://github.com",
    placeholder: "https://github.com/username",
  },
  {
    id: "geeksforgeeks",
    name: "GeeksforGeeks",
    color: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-200",
    icon: "🌿",
    url: "https://geeksforgeeks.org",
    placeholder: "https://www.geeksforgeeks.org/user/username",
  },
];

const DIFFICULTY_COLORS = {
  easy: "text-emerald-600 bg-emerald-50 border-emerald-200",
  medium: "text-amber-600 bg-amber-50 border-amber-200",
  hard: "text-red-600 bg-red-50 border-red-200",
};

const defaultStats = () => ({
  easy: 0,
  medium: 0,
  hard: 0,
  totalSolved: 0,
  streak: 0,
  ranking: 0,
  links: {},
});

export default function CodingPractice() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(defaultStats());
  const [links, setLinks] = useState({});
  const [editingLinks, setEditingLinks] = useState(false);
  const [editingStats, setEditingStats] = useState(false);
  const [linkDraft, setLinkDraft] = useState({});
  const [statDraft, setStatDraft] = useState({});
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [leetcodeUsername, setLeetcodeUsername] = useState("");
  const [leetcodeProfile, setLeetcodeProfile] = useState(null);
  const [leetcodeLoading, setLeetcodeLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await profileService
          .getMe()
          .catch(() => ({ data: { data: null } }));
        const data = res.data?.data;
        if (data?.codingStats) {
          setStats({ ...defaultStats(), ...data.codingStats });
          setLinks(data.codingStats.links || {});
        }
        if (data?.leetcodeUsername) {
          setLeetcodeUsername(data.leetcodeUsername);
          try {
            const lcRes = await integrationService.getLeetCodeStats(
              data.leetcodeUsername,
            );
            setLeetcodeProfile(lcRes.data?.data || null);
          } catch {
            // Keep page usable even if external stats provider is down.
            setLeetcodeProfile(null);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaveLinks = async () => {
    try {
      setSaving(true);
      setError("");
      const updatedStats = { ...stats, links: { ...links, ...linkDraft } };
      await profileService.updateBasic({ codingStats: updatedStats });
      setLinks(updatedStats.links);
      setStats(updatedStats);
      setLinkDraft({});
      setEditingLinks(false);
      setSuccess("Links saved!");
      setTimeout(() => setSuccess(""), 2500);
    } catch {
      setError("Failed to save links.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStats = async () => {
    try {
      setSaving(true);
      setError("");
      const easy = parseInt(statDraft.easy ?? stats.easy) || 0;
      const medium = parseInt(statDraft.medium ?? stats.medium) || 0;
      const hard = parseInt(statDraft.hard ?? stats.hard) || 0;
      const streak = parseInt(statDraft.streak ?? stats.streak) || 0;
      const updatedStats = {
        ...stats,
        easy,
        medium,
        hard,
        totalSolved: easy + medium + hard,
        streak,
        links,
      };
      await profileService.updateBasic({ codingStats: updatedStats });
      setStats(updatedStats);
      setStatDraft({});
      setEditingStats(false);
      setSuccess("Stats updated!");
      setTimeout(() => setSuccess(""), 2500);
    } catch {
      setError("Failed to save stats.");
    } finally {
      setSaving(false);
    }
  };

  const totalSolved =
    stats.easy + stats.medium + stats.hard || stats.totalSolved;
  const maxSolved = Math.max(totalSolved, 1);

  const handleFetchLeetCode = async () => {
    const username = (leetcodeUsername || "").trim();
    if (!username) {
      setError("Enter your LeetCode username first.");
      return;
    }

    try {
      setLeetcodeLoading(true);
      setError("");
      const res = await integrationService.getLeetCodeStats(username);
      const lcData = res.data?.data;
      if (!lcData) {
        setError("No LeetCode data found for this user.");
        return;
      }

      const updatedStats = {
        ...stats,
        easy: lcData.easySolved || 0,
        medium: lcData.mediumSolved || 0,
        hard: lcData.hardSolved || 0,
        totalSolved: lcData.totalSolved || 0,
        ranking: lcData.ranking || 0,
        links: {
          ...links,
          leetcode: `https://leetcode.com/${lcData.username || username}`,
        },
      };

      await profileService.updateBasic({
        leetcodeUsername: lcData.username || username,
        codingStats: updatedStats,
      });

      setStats(updatedStats);
      setLinks(updatedStats.links);
      setLeetcodeUsername(lcData.username || username);
      setLeetcodeProfile(lcData);
      setSuccess("LeetCode profile synced!");
      setTimeout(() => setSuccess(""), 2500);
    } catch (err) {
      setLeetcodeProfile(null);
      setError(
        err?.response?.data?.message || "Failed to fetch LeetCode profile.",
      );
    } finally {
      setLeetcodeLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 mb-0.5 flex items-center gap-2">
            <Code2 className="w-6 h-6 text-violet-600" />
            Coding Practice
          </h1>
          <p className="text-sm text-slate-400">
            Track your competitive programming stats and platform profiles
          </p>
        </div>

        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700">
            <Check className="w-4 h-4" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            <X className="w-4 h-4" /> {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-violet-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading…</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 text-center">
                <Target className="w-6 h-6 text-violet-500 mx-auto mb-1" />
                <p className="text-2xl font-bold text-slate-900">
                  {totalSolved}
                </p>
                <p className="text-xs text-slate-400">Problems Solved</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 text-center">
                <Zap className="w-6 h-6 text-amber-500 mx-auto mb-1" />
                <p className="text-2xl font-bold text-slate-900">
                  {stats.streak}
                </p>
                <p className="text-xs text-slate-400">Day Streak</p>
              </div>
              <div className="bg-emerald-50 rounded-2xl border border-emerald-200 shadow-sm p-4 text-center">
                <TrendingUp className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                <p className="text-2xl font-bold text-emerald-700">
                  {stats.easy}
                </p>
                <p className="text-xs text-emerald-600 font-medium">Easy</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 text-center">
                <Award className="w-6 h-6 text-red-500 mx-auto mb-1" />
                <p className="text-2xl font-bold text-slate-900">
                  {stats.hard}
                </p>
                <p className="text-xs text-slate-400">Hard Solved</p>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-800">
                  Problem Breakdown
                </h2>
                <button
                  onClick={() => {
                    setStatDraft({
                      easy: stats.easy,
                      medium: stats.medium,
                      hard: stats.hard,
                      streak: stats.streak,
                    });
                    setEditingStats(true);
                  }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-gray-200 rounded-lg px-2.5 py-1 hover:bg-gray-50"
                >
                  <Pencil className="w-3.5 h-3.5" /> Update Stats
                </button>
              </div>

              {editingStats ? (
                <div className="space-y-3">
                  {["easy", "medium", "hard", "streak"].map((key) => (
                    <div key={key} className="flex items-center gap-3">
                      <label className="w-20 text-xs font-medium text-slate-600 capitalize">
                        {key}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={statDraft[key] ?? ""}
                        onChange={(e) =>
                          setStatDraft((p) => ({ ...p, [key]: e.target.value }))
                        }
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
                      />
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={handleSaveStats}
                      disabled={saving}
                      className="px-4 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg hover:bg-violet-700 disabled:opacity-60"
                    >
                      {saving ? "Saving…" : "Save"}
                    </button>
                    <button
                      onClick={() => setEditingStats(false)}
                      className="px-4 py-1.5 border border-gray-200 text-gray-600 text-xs rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { key: "easy", label: "Easy", color: "bg-emerald-500" },
                    { key: "medium", label: "Medium", color: "bg-amber-400" },
                    { key: "hard", label: "Hard", color: "bg-red-500" },
                  ].map(({ key, label, color }) => (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span
                          className={`font-semibold ${DIFFICULTY_COLORS[key].split(" ")[0]}`}
                        >
                          {label}
                        </span>
                        <span className="text-slate-500">
                          {stats[key]} solved
                        </span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${color} transition-all duration-700`}
                          style={{
                            width: `${Math.round((stats[key] / maxSolved) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Platform Links */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <div className="mb-5 p-4 rounded-xl border border-amber-200 bg-amber-50/70">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">
                      LeetCode Integration
                    </h3>
                    <p className="text-xs text-amber-800/80 mt-0.5">
                      Fetch profile details and auto-fill your coding stats
                    </p>
                  </div>
                  <div className="flex w-full sm:w-auto gap-2">
                    <input
                      type="text"
                      value={leetcodeUsername}
                      onChange={(e) => setLeetcodeUsername(e.target.value)}
                      placeholder="LeetCode username"
                      className="flex-1 sm:w-56 border border-amber-200 bg-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                    <button
                      onClick={handleFetchLeetCode}
                      disabled={leetcodeLoading}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 disabled:opacity-60 inline-flex items-center gap-1.5"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${leetcodeLoading ? "animate-spin" : ""}`}
                      />
                      {leetcodeLoading ? "Syncing" : "Sync"}
                    </button>
                  </div>
                </div>

                {leetcodeProfile && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2">
                    <div className="bg-white border border-amber-100 rounded-lg p-2">
                      <p className="text-[10px] text-slate-500">Username</p>
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {leetcodeProfile.username}
                      </p>
                    </div>
                    <div className="bg-white border border-amber-100 rounded-lg p-2">
                      <p className="text-[10px] text-slate-500">Ranking</p>
                      <p className="text-xs font-bold text-slate-800">
                        {leetcodeProfile.ranking || 0}
                      </p>
                    </div>
                    <div className="bg-white border border-amber-100 rounded-lg p-2">
                      <p className="text-[10px] text-slate-500">Solved</p>
                      <p className="text-xs font-bold text-slate-800">
                        {leetcodeProfile.totalSolved || 0}
                      </p>
                    </div>
                    <div className="bg-white border border-amber-100 rounded-lg p-2">
                      <p className="text-[10px] text-slate-500">Reputation</p>
                      <p className="text-xs font-bold text-slate-800">
                        {leetcodeProfile.reputation || 0}
                      </p>
                    </div>
                    <div className="bg-white border border-amber-100 rounded-lg p-2">
                      <p className="text-[10px] text-slate-500">
                        Contributions
                      </p>
                      <p className="text-xs font-bold text-slate-800">
                        {leetcodeProfile.contributionPoints || 0}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-800">
                  Platform Profiles
                </h2>
                <button
                  onClick={() => {
                    setLinkDraft({ ...links });
                    setEditingLinks(true);
                  }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-gray-200 rounded-lg px-2.5 py-1 hover:bg-gray-50"
                >
                  <Plus className="w-3.5 h-3.5" /> Add / Edit Links
                </button>
              </div>

              {editingLinks ? (
                <div className="space-y-3">
                  {PLATFORMS.map((p) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <span className="text-base">{p.icon}</span>
                      <label className="w-28 text-xs font-medium text-slate-600 shrink-0">
                        {p.name}
                      </label>
                      <input
                        type="url"
                        placeholder={p.placeholder}
                        value={linkDraft[p.id] || ""}
                        onChange={(e) =>
                          setLinkDraft((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-violet-300"
                      />
                      {linkDraft[p.id] && (
                        <button
                          onClick={() =>
                            setLinkDraft((prev) => ({ ...prev, [p.id]: "" }))
                          }
                        >
                          <Trash2 className="w-4 h-4 text-red-400 hover:text-red-600" />
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSaveLinks}
                      disabled={saving}
                      className="px-4 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg hover:bg-violet-700 disabled:opacity-60"
                    >
                      {saving ? "Saving…" : "Save Links"}
                    </button>
                    <button
                      onClick={() => setEditingLinks(false)}
                      className="px-4 py-1.5 border border-gray-200 text-gray-600 text-xs rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {PLATFORMS.map((p) => {
                    const url = links[p.id];
                    return (
                      <a
                        key={p.id}
                        href={url || p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-3 rounded-xl border p-3 transition-all hover:shadow-sm ${p.bg} ${p.border}`}
                      >
                        <span className="text-xl">{p.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-bold ${p.color}`}>
                            {p.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {url || "Click to visit →"}
                          </p>
                        </div>
                        <ExternalLink
                          className={`w-3.5 h-3.5 shrink-0 ${p.color} opacity-60`}
                        />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="bg-violet-50 border border-violet-200 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-violet-800 mb-3">
                💡 Practice Tips
              </h2>
              <ul className="space-y-2 text-xs text-violet-700">
                <li>
                  • Solve at least <strong>2 problems daily</strong> to maintain
                  your streak
                </li>
                <li>
                  • Focus on <strong>Arrays, Strings, Trees, and DP</strong> for
                  placement prep
                </li>
                <li>
                  • Aim for <strong>150+ problems</strong> before campus
                  placements begin
                </li>
                <li>
                  • Practice on <strong>LeetCode</strong> and mock tests on{" "}
                  <strong>HackerRank</strong>
                </li>
                <li>
                  • Maintain a <strong>GitHub</strong> profile with regular
                  commits to show activity
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
