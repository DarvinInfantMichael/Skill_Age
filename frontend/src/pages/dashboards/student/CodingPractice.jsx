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
  RefreshCw,
  AlertCircle,
  Edit2,
  Trash2,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { profileService, integrationService } from "../../../services";

const PLATFORMS = [
  { id: "leetcode", name: "LeetCode", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200", icon: "🟡", url: "https://leetcode.com", placeholder: "https://leetcode.com/u/username" },
  { id: "hackerrank", name: "HackerRank", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", icon: "🟢", url: "https://hackerrank.com", placeholder: "https://hackerrank.com/profile/username" },
  { id: "codechef", name: "CodeChef", color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", icon: "🍴", url: "https://codechef.com", placeholder: "https://codechef.com/users/username" },
  { id: "codeforces", name: "Codeforces", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200", icon: "🔵", url: "https://codeforces.com", placeholder: "https://codeforces.com/profile/username" },
  { id: "github", name: "GitHub", color: "text-slate-700", bg: "bg-slate-50", border: "border-slate-200", icon: "⚫", url: "https://github.com", placeholder: "https://github.com/username" },
  { id: "geeksforgeeks", name: "GeeksforGeeks", color: "text-green-700", bg: "bg-green-50", border: "border-green-200", icon: "🌿", url: "https://geeksforgeeks.org", placeholder: "https://www.geeksforgeeks.org/user/username" },
  { id: "hackerearth", name: "HackerEarth", color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200", icon: "🔷", url: "https://hackerearth.com", placeholder: "https://www.hackerearth.com/@username" },
];

const defaultStats = () => ({ easy: 0, medium: 0, hard: 0, totalSolved: 0, streak: 0, ranking: 0, links: {} });

const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100";

export default function CodingPractice() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(defaultStats());
  const [links, setLinks] = useState({});
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [leetcodeUsername, setLeetcodeUsername] = useState("");
  const [leetcodeProfile, setLeetcodeProfile] = useState(null);
  const [leetcodeLoading, setLeetcodeLoading] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showLinksModal, setShowLinksModal] = useState(false);
  const [linkModal, setLinkModal] = useState(null);
  const [statDraft, setStatDraft] = useState({});
  const [linkDraft, setLinkDraft] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await profileService.getMe().catch(() => ({ data: { data: null } }));
        const data = res.data?.data;
        if (data?.codingStats) {
          setStats({ ...defaultStats(), ...data.codingStats });
          setLinks(data.codingStats.links || {});
        }
        if (data?.leetcodeUsername) {
          setLeetcodeUsername(data.leetcodeUsername);
          try {
            const lcRes = await integrationService.getLeetCodeStats(data.leetcodeUsername);
            setLeetcodeProfile(lcRes.data?.data || null);
          } catch { setLeetcodeProfile(null); }
        }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const flash = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => (isError ? setError("") : setSuccess("")), 2500);
  };

  const handleSaveStats = async () => {
    try {
      setSaving(true); setError("");
      const easy = parseInt(statDraft.easy ?? stats.easy) || 0;
      const medium = parseInt(statDraft.medium ?? stats.medium) || 0;
      const hard = parseInt(statDraft.hard ?? stats.hard) || 0;
      const streak = parseInt(statDraft.streak ?? stats.streak) || 0;
      const updated = { ...stats, easy, medium, hard, totalSolved: easy + medium + hard, streak, links };
      await profileService.updateBasic({ codingStats: updated });
      setStats(updated); setShowStatsModal(false); flash("Stats updated!");
    } catch { flash("Failed to save stats.", true); } finally { setSaving(false); }
  };

  const handleSaveAllLinks = async () => {
    try {
      setSaving(true); setError("");
      const merged = { ...links, ...linkDraft };
      Object.keys(merged).forEach((k) => { if (!merged[k]?.trim()) delete merged[k]; });
      const updated = { ...stats, links: merged };
      await profileService.updateBasic({ codingStats: updated });
      setLinks(merged); setStats(updated); setShowLinksModal(false); flash("Platform links saved!");
    } catch { flash("Failed to save links.", true); } finally { setSaving(false); }
  };

  const handleSaveSingleLink = async () => {
    if (!linkModal) return;
    try {
      setSaving(true); setError("");
      const merged = { ...links };
      const url = linkModal.url?.trim();
      if (url) merged[linkModal.platformId] = url; else delete merged[linkModal.platformId];
      const updated = { ...stats, links: merged };
      await profileService.updateBasic({ codingStats: updated });
      setLinks(merged); setStats(updated); setLinkModal(null); flash(url ? "Link saved!" : "Link removed!");
    } catch { flash("Failed to save.", true); } finally { setSaving(false); }
  };

  const handleRemoveLink = async (platformId) => {
    if (!window.confirm("Remove this platform link?")) return;
    try {
      setSaving(true);
      const merged = { ...links }; delete merged[platformId];
      const updated = { ...stats, links: merged };
      await profileService.updateBasic({ codingStats: updated });
      setLinks(merged); setStats(updated); flash("Link removed!");
    } catch { flash("Failed to remove.", true); } finally { setSaving(false); }
  };

  const handleFetchLeetCode = async () => {
    const username = (leetcodeUsername || "").trim();
    if (!username) { flash("Enter your LeetCode username first.", true); return; }
    try {
      setLeetcodeLoading(true); setError("");
      const res = await integrationService.getLeetCodeStats(username);
      const lcData = res.data?.data;
      if (!lcData) { flash("No LeetCode data found for this user.", true); return; }
      const updatedLinks = { ...links, leetcode: `https://leetcode.com/${lcData.username || username}` };
      const updated = { ...stats, easy: lcData.easySolved || 0, medium: lcData.mediumSolved || 0, hard: lcData.hardSolved || 0, totalSolved: lcData.totalSolved || 0, ranking: lcData.ranking || 0, links: updatedLinks };
      await profileService.updateBasic({ leetcodeUsername: lcData.username || username, codingStats: updated });
      setStats(updated); setLinks(updatedLinks); setLeetcodeUsername(lcData.username || username); setLeetcodeProfile(lcData); flash("LeetCode profile synced!");
    } catch (err) {
      setLeetcodeProfile(null); flash(err?.response?.data?.message || "Failed to fetch LeetCode profile.", true);
    } finally { setLeetcodeLoading(false); }
  };

  const totalSolved = stats.easy + stats.medium + stats.hard || stats.totalSolved;
  const maxSolved = Math.max(totalSolved, 1);
  const linkedPlatforms = PLATFORMS.filter((p) => links[p.id]);
  const unlinkedPlatforms = PLATFORMS.filter((p) => !links[p.id]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 mb-0.5 flex items-center gap-2">
            <Code2 className="w-6 h-6 text-violet-600" /> Coding Practice
          </h1>
          <p className="text-sm text-slate-400">Track your competitive programming stats and platform profiles</p>
        </div>

        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700">
            <Check className="w-4 h-4 shrink-0" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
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
              {[
                { icon: <Target className="w-5 h-5 text-violet-500" />, value: totalSolved, label: "Problems Solved" },
                { icon: <Zap className="w-5 h-5 text-amber-500" />, value: stats.streak, label: "Day Streak" },
                { icon: <TrendingUp className="w-5 h-5 text-emerald-500" />, value: stats.medium, label: "Medium Solved" },
                { icon: <Award className="w-5 h-5 text-red-500" />, value: stats.hard, label: "Hard Solved" },
              ].map(({ icon, value, label }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 text-center">
                  <div className="flex justify-center mb-1">{icon}</div>
                  <p className="text-2xl font-bold text-slate-900">{value}</p>
                  <p className="text-xs text-slate-400">{label}</p>
                </div>
              ))}
            </div>

            {/* Problem Breakdown */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Problem Breakdown</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Easy · Medium · Hard distribution</p>
                </div>
                <button
                  onClick={() => { setStatDraft({ easy: stats.easy, medium: stats.medium, hard: stats.hard, streak: stats.streak }); setShowStatsModal(true); }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-all"
                >
                  <Pencil className="w-3.5 h-3.5" /> Update Stats
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { key: "easy", label: "Easy", color: "bg-emerald-500", textColor: "text-emerald-600" },
                  { key: "medium", label: "Medium", color: "bg-amber-400", textColor: "text-amber-600" },
                  { key: "hard", label: "Hard", color: "bg-red-500", textColor: "text-red-600" },
                ].map(({ key, label, color, textColor }) => (
                  <div key={key}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className={`font-semibold ${textColor}`}>{label}</span>
                      <span className="text-slate-500">{stats[key]} solved</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-2 rounded-full ${color} transition-all duration-700`} style={{ width: `${Math.round((stats[key] / maxSolved) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center gap-6 text-xs text-slate-500">
                <span>Total: <strong className="text-slate-800">{totalSolved}</strong></span>
                {stats.ranking > 0 && <span>Ranking: <strong className="text-slate-800">#{stats.ranking}</strong></span>}
                {stats.streak > 0 && <span>🔥 <strong className="text-slate-800">{stats.streak}</strong> day streak</span>}
              </div>
            </div>

            {/* LeetCode Integration */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">🟡</span>
                <h2 className="text-sm font-semibold text-slate-800">LeetCode Integration</h2>
              </div>
              <p className="text-xs text-slate-400 mb-4">Auto-sync your LeetCode stats by entering your username</p>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={leetcodeUsername}
                  onChange={(e) => setLeetcodeUsername(e.target.value)}
                  placeholder="Enter LeetCode username"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-200 bg-white"
                  onKeyDown={(e) => e.key === "Enter" && handleFetchLeetCode()}
                />
                <button
                  onClick={handleFetchLeetCode}
                  disabled={leetcodeLoading}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 disabled:opacity-60 inline-flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${leetcodeLoading ? "animate-spin" : ""}`} />
                  {leetcodeLoading ? "Syncing…" : "Sync"}
                </button>
              </div>
              {leetcodeProfile && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {[
                    { label: "Username", value: leetcodeProfile.username },
                    { label: "Ranking", value: `#${leetcodeProfile.ranking || 0}` },
                    { label: "Solved", value: leetcodeProfile.totalSolved || 0 },
                    { label: "Reputation", value: leetcodeProfile.reputation || 0 },
                    { label: "Points", value: leetcodeProfile.contributionPoints || 0 },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-amber-50 border border-amber-100 rounded-lg p-2.5">
                      <p className="text-[10px] text-amber-700 font-medium">{label}</p>
                      <p className="text-xs font-bold text-slate-800 truncate mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Platform Profiles */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Platform Profiles</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{linkedPlatforms.length} of {PLATFORMS.length} platforms linked</p>
                </div>
                <button
                  onClick={() => { setLinkDraft({ ...links }); setShowLinksModal(true); }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Manage Links
                </button>
              </div>

              {linkedPlatforms.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-4">
                  {linkedPlatforms.map((p) => (
                    <div key={p.id} className={`flex items-center gap-3 rounded-xl border ${p.border} ${p.bg} p-3`}>
                      <span className="text-xl shrink-0">{p.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold ${p.color}`}>{p.name}</p>
                        <a href={links[p.id]} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-0.5 text-[10px] text-slate-400 hover:text-indigo-600 truncate">
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{links[p.id].replace(/^https?:\/\//, "")}</span>
                        </a>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button onClick={() => setLinkModal({ platformId: p.id, url: links[p.id] })}
                          className="p-1 rounded text-slate-300 hover:text-violet-600 hover:bg-violet-50" title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleRemoveLink(p.id)} disabled={saving}
                          className="p-1 rounded text-slate-300 hover:text-red-500 hover:bg-red-50" title="Remove">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

       
            </div>

            {/* Tips */}
            <div className="bg-violet-50 border border-violet-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-violet-800 mb-3">💡 Practice Tips</h2>
              <ul className="space-y-1.5 text-xs text-violet-700">
                <li>• Solve at least <strong>2 problems daily</strong> to maintain your streak</li>
                <li>• Focus on <strong>Arrays, Strings, Trees, and DP</strong> for placement prep</li>
                <li>• Aim for <strong>150+ problems</strong> before campus placements begin</li>
                <li>• Practice on <strong>LeetCode</strong> and mock tests on <strong>HackerRank</strong></li>
                <li>• Maintain a <strong>GitHub</strong> profile with regular commits to show activity</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Update Stats Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-800">Update Coding Stats</h3>
              <button onClick={() => setShowStatsModal(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              {[
                { key: "easy", label: "Easy Solved", color: "text-emerald-600" },
                { key: "medium", label: "Medium Solved", color: "text-amber-600" },
                { key: "hard", label: "Hard Solved", color: "text-red-600" },
                { key: "streak", label: "Day Streak", color: "text-violet-600" },
              ].map(({ key, label, color }) => (
                <div key={key}>
                  <label className={`mb-1.5 block text-xs font-semibold ${color}`}>{label}</label>
                  <input type="number" min="0" value={statDraft[key] ?? ""} onChange={(e) => setStatDraft((p) => ({ ...p, [key]: e.target.value }))} className={inputCls} placeholder="0" />
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <button onClick={handleSaveStats} disabled={saving} className="flex-1 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-60">
                  {saving ? "Saving…" : "Save"}
                </button>
                <button onClick={() => setShowStatsModal(false)} className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage All Links Modal */}
      {showLinksModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-800">Manage Platform Links</h3>
              <button onClick={() => setShowLinksModal(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto p-5 space-y-4">
              {PLATFORMS.map((p) => (
                <div key={p.id}>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <span>{p.icon}</span> {p.name}
                  </label>
                  <div className="relative flex items-center">
                    <input type="url" placeholder={p.placeholder}
                      value={linkDraft[p.id] ?? links[p.id] ?? ""}
                      onChange={(e) => setLinkDraft((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      className={inputCls} />
                    {(linkDraft[p.id] ?? links[p.id]) && (
                      <button type="button" onClick={() => setLinkDraft((prev) => ({ ...prev, [p.id]: "" }))}
                        className="absolute right-2.5 text-slate-300 hover:text-red-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 border-t border-gray-100 px-5 py-4">
              <button onClick={handleSaveAllLinks} disabled={saving} className="flex-1 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-60">
                {saving ? "Saving…" : "Save All Links"}
              </button>
              <button onClick={() => setShowLinksModal(false)} className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Single Link Edit Modal */}
      {linkModal && (() => {
        const p = PLATFORMS.find((pl) => pl.id === linkModal.platformId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <span>{p?.icon}</span> {p?.name}
                </h3>
                <button onClick={() => setLinkModal(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Profile URL</label>
                  <input type="url" autoFocus placeholder={p?.placeholder} value={linkModal.url}
                    onChange={(e) => setLinkModal((prev) => ({ ...prev, url: e.target.value }))}
                    className={inputCls} />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSaveSingleLink} disabled={saving}
                    className="flex-1 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-60">
                    {saving ? "Saving…" : "Save"}
                  </button>
                  <button onClick={() => setLinkModal(null)} className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
