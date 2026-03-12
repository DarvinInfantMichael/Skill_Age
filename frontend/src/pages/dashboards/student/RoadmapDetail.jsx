import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  ChevronRight,
  CheckCircle,
  Circle,
  Map,
  Info,
  X,
  Bot,
  BookOpen,
  ArrowLeft,
} from "lucide-react";
import { profileService } from "../../../services";
import { studentMenuItems } from "../../../constants/studentMenu";
import { roadmaps } from "../../../constants/roadmapsData";

const typeColors = {
  essential: { badge: "bg-red-100 text-red-700" },
  recommended: { badge: "bg-yellow-100 text-yellow-700" },
  optional: { badge: "bg-gray-100 text-gray-600" },
};

export default function RoadmapDetail() {
  const { track } = useParams();
  const navigate = useNavigate();
  const roadmap = roadmaps[track];

  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("roadmap_progress") || "{}");
    } catch {
      return {};
    }
  });
  const [selectedStage, setSelectedStage] = useState(null);
  const [_syncState, setSyncState] = useState("idle");

  // Redirect if track is invalid
  useEffect(() => {
    if (!roadmap) navigate("/dashboard/student/roadmaps", { replace: true });
  }, [roadmap, navigate]);

  useEffect(() => {
    const load = async () => {
      try {
        setSyncState("syncing");
        const res = await profileService.getRoadmapProgress();
        const data = res.data?.data || {};
        const topics = data.completedTopics || {};
        setCompletedTopics(topics);
        localStorage.setItem("roadmap_progress", JSON.stringify(topics));
        setSyncState("synced");
      } catch {
        setSyncState("offline");
      }
    };
    load();
  }, []);

  if (!roadmap) return null;

  const isCompleted = (si, ti) => !!completedTopics[`${track}-${si}-${ti}`];

  const getProgress = (si, stage) => {
    const total = stage.topics.length;
    const done = stage.topics.filter((_, ti) => isCompleted(si, ti)).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  const getTotalProgress = () => {
    let total = 0,
      done = 0;
    roadmap.stages.forEach((stage, si) => {
      stage.topics.forEach((_, ti) => {
        total++;
        if (isCompleted(si, ti)) done++;
      });
    });
    return {
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  };

  const totalProgress = getTotalProgress();

  const persist = async (topicsMap) => {
    localStorage.setItem("roadmap_progress", JSON.stringify(topicsMap));
    try {
      setSyncState("syncing");
      await profileService.updateRoadmapProgress({
        selectedTrack: track,
        completedTopics: topicsMap,
      });
      setSyncState("synced");
    } catch {
      setSyncState("offline");
    }
  };

  const toggleTopic = (si, ti) => {
    const key = `${track}-${si}-${ti}`;
    setCompletedTopics((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      persist(updated);
      return updated;
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-5">
          <button
            onClick={() => navigate("/dashboard/student/roadmaps")}
            className="mb-3 flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Roadmaps
          </button>
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            {roadmap.emoji} {roadmap.title}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            {roadmap.description}
          </p>
        </div>

        {/* Sub-nav */}
        <div className="flex border-b border-gray-200 mb-6 -mx-6 px-6 sticky top-0 bg-gray-50/90 backdrop-blur-sm z-10">
          <button className="px-3 py-2.5 border-b-2 border-slate-800 text-xs font-semibold text-slate-900 flex items-center gap-2">
            <Map className="w-3.5 h-3.5" />
            Roadmap
          </button>
          <button className="px-3 py-2.5 border-b-2 border-transparent text-xs font-medium text-slate-400 hover:text-slate-600 flex items-center gap-2 transition-colors">
            <Bot className="w-3.5 h-3.5" />
            AI Tutor
          </button>
        </div>

        {/* Info / Progress Box */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-8">
          <div className="flex items-center gap-3 p-4 bg-gray-50 border-b border-gray-200">
            <Info className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-semibold text-slate-700">
              What is a {roadmap.title}?
            </span>
          </div>
          <div className="p-4 text-slate-600 text-sm leading-relaxed">
            <p className="mb-1">
              A {roadmap.title} roadmap provides a structured path to mastering
              the technical skills required for this career.
            </p>
            <p>
              Follow the stages sequentially, mark topics as completed to track
              progress, and click any stage to open its study guide.
            </p>
          </div>
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">
                {totalProgress.pct}% complete
              </span>
              <span className="text-xs text-slate-400">
                ({totalProgress.done} of {totalProgress.total} topics)
              </span>
            </div>
            <div className="w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-800 rounded-full transition-all duration-500"
                style={{ width: `${totalProgress.pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* ===== SNAKE ROADMAP ===== */}
        <div className="relative py-4 max-w-2xl mx-auto">
          {roadmap.stages.map((stage, si) => {
            const isFirst = si === 0;
            const pos = isFirst ? "center" : si % 2 === 1 ? "left" : "right";
            const hasNext = si + 1 < roadmap.stages.length;
            const ni = si + 1;
            const nextPos = !hasNext
              ? null
              : ni === 1
                ? "left"
                : ni % 2 === 1
                  ? "left"
                  : "right";
            const progress = getProgress(si, stage);

            const xOf = (p) => (p === "left" ? 25 : p === "right" ? 75 : 50);
            const fromX = xOf(pos);
            const toX = nextPos ? xOf(nextPos) : fromX;

            return (
              <div key={si}>
                {/* Stage Box */}
                <div
                  className={`flex ${
                    pos === "right"
                      ? "justify-end"
                      : pos === "left"
                        ? "justify-start"
                        : "justify-center"
                  }`}
                >
                  <button
                    onClick={() =>
                      setSelectedStage(selectedStage === si ? null : si)
                    }
                    className={`w-[260px] sm:w-[280px] text-left rounded-xl border-2 p-4 transition-shadow group ${
                      selectedStage === si
                        ? "bg-white border-slate-800 shadow-md"
                        : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">
                        {stage.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          Step {si + 1}
                        </p>
                        <h3 className="font-semibold text-slate-900 text-sm leading-tight mt-0.5">
                          {stage.title}
                        </h3>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-slate-700 rounded-full transition-all duration-500"
                              style={{ width: `${progress.pct}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-medium text-slate-400 whitespace-nowrap">
                            {progress.done}/{progress.total}
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-transform flex-shrink-0 mt-2 text-gray-300 ${
                          selectedStage === si ? "rotate-90 text-slate-600" : "group-hover:text-slate-500"
                        }`}
                      />
                    </div>
                  </button>
                </div>

                {/* Snake connector */}
                {hasNext && (
                  <div className="relative h-12 pointer-events-none">
                    <svg
                      className="w-full h-full"
                      viewBox="0 0 100 40"
                      preserveAspectRatio="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d={`M ${fromX} 0 C ${fromX} 20, ${toX} 20, ${toX} 40`}
                        stroke="#d1d5db"
                        strokeWidth="0.8"
                        fill="none"
                        strokeLinecap="round"
                      />
                      <circle cx={toX} cy="38" r="1.2" fill="#d1d5db" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Related Roadmaps */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <p className="text-sm font-semibold text-slate-700 mb-4">
            Continue your learning journey
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {Object.entries(roadmaps)
              .filter(([key]) => key !== track)
              .map(([key, rm]) => (
                <button
                  key={key}
                  onClick={() => navigate(`/dashboard/student/roadmaps/${key}`)}
                  className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-shadow text-sm"
                >
                  <span className="text-base">{rm.emoji}</span>
                  <span className="font-medium text-slate-700">{rm.title}</span>
                </button>
              ))}
          </div>
        </div>

        {/* Completion banner */}
        {totalProgress.pct === 100 && (
          <div className="fixed inset-x-0 bottom-8 px-4 z-50 pointer-events-none">
            <div className="max-w-md mx-auto bg-gray-900 text-white p-5 rounded-xl shadow-2xl border border-white/10 flex items-center gap-4 pointer-events-auto">
              <div className="w-12 h-12 bg-yellow-400 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
                🏆
              </div>
              <div>
                <p className="text-sm font-semibold">Roadmap Complete!</p>
                <p className="text-xs text-gray-400">
                  You&apos;ve mastered the {roadmap.title} track.
                </p>
                <button
                  onClick={() => navigate("/dashboard/student/roadmaps")}
                  className="mt-1 text-xs text-yellow-400 font-semibold hover:underline"
                >
                  Explore more roadmaps →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== STAGE SIDEBAR (drawer) ===== */}
        {selectedStage !== null && roadmap.stages[selectedStage] && (() => {
          const stage = roadmap.stages[selectedStage];
          const p = getProgress(selectedStage, stage);
          return (
            <>
              <div
                onClick={() => setSelectedStage(null)}
                className="fixed inset-0 bg-black/20 z-40"
              />
              <div className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col">
                {/* Header */}
                <div className="p-5 bg-gray-900 text-white flex-shrink-0">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{stage.icon}</span>
                      <div>
                        <p className="text-xs font-semibold opacity-60 uppercase tracking-wider">
                          Step {selectedStage + 1}
                        </p>
                        <h2 className="text-base font-semibold leading-tight">
                          {stage.title}
                        </h2>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedStage(null)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex justify-between text-xs font-medium mb-1.5 opacity-75">
                    <span>
                      {p.done} of {p.total} topics
                    </span>
                    <span>{p.pct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-500"
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto">
                  {/* How to Study */}
                  <div className="p-5 border-b border-gray-100">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2 text-sm">
                      <BookOpen className="w-4 h-4 text-blue-500" />
                      How to Study This Stage
                    </h3>
                    <ul className="space-y-2">
                      {[
                        "Master Essential topics first — they're your foundation.",
                        "Follow the resource links for structured learning.",
                        "Build a small project using what you learn here.",
                        "Spend 2–4 days per essential topic before moving on.",
                        "Revisit Recommended topics once essentials feel solid.",
                      ].map((tip, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-slate-500"
                        >
                          <span className="text-blue-400 mt-0.5 flex-shrink-0">
                            •
                          </span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Topics & Resources */}
                  <div className="p-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                      Topics &amp; Resources
                    </h3>
                    <div className="space-y-2">
                      {stage.topics.map((topic, ti) => {
                        const completed = isCompleted(selectedStage, ti);
                        const colors = typeColors[topic.type];
                        return (
                          <div
                            key={ti}
                            onClick={() => toggleTopic(selectedStage, ti)}
                            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                              completed
                                ? "bg-green-50 border-green-100"
                                : "bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {completed ? (
                                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p
                                    className={`text-sm font-medium ${completed ? "text-gray-400 line-through" : "text-slate-800"}`}
                                  >
                                    {topic.name}
                                  </p>
                                  <span
                                    className={`text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded flex-shrink-0 ${colors.badge}`}
                                  >
                                    {topic.type}
                                  </span>
                                </div>
                                {topic.resources.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                                    {topic.resources.map((res, ri) => (
                                      <span
                                        key={ri}
                                        className="text-[9px] px-2 py-0.5 rounded border border-blue-100 bg-blue-50 text-blue-600 font-medium"
                                      >
                                        {res}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}
