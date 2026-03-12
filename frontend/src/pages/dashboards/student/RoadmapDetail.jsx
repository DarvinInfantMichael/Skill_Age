import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // eslint-disable-line no-unused-vars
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
    <div className="flex min-h-screen bg-[#f9fafb]">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="flex-1 dashboard-content overflow-y-auto relative">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 relative z-10">
          <div className="animate-in fade-in duration-500">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => navigate("/dashboard/student/roadmaps")}
                className="mb-4 flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                All Roadmaps
              </button>
              <h1 className="text-4xl sm:text-6xl font-black text-gray-900 mb-2">
                {roadmap.emoji} {roadmap.title}
              </h1>
              <p className="text-gray-500 text-lg max-w-2xl">
                {roadmap.description}
              </p>
            </div>

            {/* Sub-nav */}
            <div className="flex border-b border-gray-200 mb-8 sticky top-0 bg-[#f9fafb]/80 backdrop-blur-md z-20 pt-2">
              <button className="px-4 py-3 border-b-2 border-black font-bold text-sm flex items-center gap-2">
                <Map className="w-4 h-4" />
                Roadmap
              </button>
              <button className="px-4 py-3 border-b-2 border-transparent font-medium text-gray-400 hover:text-gray-600 text-sm flex items-center gap-2 transition-colors">
                <Bot className="w-4 h-4" />
                AI Tutor
              </button>
            </div>

            {/* Info / Progress Box */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-10">
              <div className="flex items-center gap-3 p-4 bg-gray-50 border-b border-gray-200">
                <Info className="w-5 h-5 text-gray-400" />
                <span className="font-bold text-sm text-gray-700">
                  What is a {roadmap.title}?
                </span>
              </div>
              <div className="p-5 text-gray-700 text-sm leading-relaxed">
                <p className="mb-2">
                  A {roadmap.title} roadmap provides a structured path to
                  mastering the technical skills required for this career in
                  2026.
                </p>
                <p>
                  Follow the stages sequentially, mark topics as completed to
                  track progress, and click any stage to open its study guide
                  and resources.
                </p>
              </div>
              <div className="bg-gray-50 p-3 flex items-center justify-between border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="bg-yellow-200 h-6 px-2 rounded flex items-center">
                    <span className="text-[10px] font-black uppercase text-yellow-900">
                      {totalProgress.pct}% DONE
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {totalProgress.done} of {totalProgress.total} topics
                  </span>
                </div>
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${totalProgress.pct}%` }}
                    className={`h-full bg-gradient-to-r ${roadmap.gradient}`}
                  />
                </div>
              </div>
            </div>

            {/* ===== SNAKE ROADMAP ===== */}
            <div className="relative py-6 max-w-2xl mx-auto">
              {roadmap.stages.map((stage, si) => {
                const isFirst = si === 0;
                const pos = isFirst
                  ? "center"
                  : si % 2 === 1
                    ? "left"
                    : "right";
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

                const xOf = (p) =>
                  p === "left" ? 25 : p === "right" ? 75 : 50;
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
                      <motion.button
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: si * 0.07 }}
                        whileHover={{ scale: 1.03, y: -2 }}
                        onClick={() =>
                          setSelectedStage(selectedStage === si ? null : si)
                        }
                        className={`w-[260px] sm:w-[280px] text-left rounded-2xl border-2 p-4 transition-all shadow-sm group ${
                          selectedStage === si
                            ? "bg-white border-blue-400 shadow-xl ring-4 ring-blue-50"
                            : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-lg"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${roadmap.gradient} flex items-center justify-center text-xl shadow-sm flex-shrink-0`}
                          >
                            {stage.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                              Step {si + 1}
                            </p>
                            <h3 className="font-black text-gray-900 text-sm leading-tight mt-0.5">
                              {stage.title}
                            </h3>
                            <div className="mt-2 flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progress.pct}%` }}
                                  className={`h-full rounded-full bg-gradient-to-r ${roadmap.gradient}`}
                                />
                              </div>
                              <span className="text-[9px] font-bold text-gray-400 whitespace-nowrap">
                                {progress.done}/{progress.total}
                              </span>
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 transition-all flex-shrink-0 mt-1.5 ${
                              selectedStage === si
                                ? "rotate-90 text-blue-500"
                                : "text-gray-300 group-hover:text-blue-400"
                            }`}
                          />
                        </div>
                      </motion.button>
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
            <div className="mt-16 pt-10 border-t border-gray-200 text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Continue your learning journey
              </h3>
              <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(roadmaps)
                  .filter(([key]) => key !== track)
                  .map(([key, rm]) => (
                    <button
                      key={key}
                      onClick={() =>
                        navigate(`/dashboard/student/roadmaps/${key}`)
                      }
                      className="flex items-center gap-3 px-6 py-3 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all group"
                    >
                      <span className="text-2xl">{rm.emoji}</span>
                      <div className="text-left">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                          Related Track
                        </p>
                        <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {rm.title}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Completion banner */}
            <AnimatePresence>
              {totalProgress.pct === 100 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="fixed inset-x-0 bottom-8 px-4 z-50 pointer-events-none"
                >
                  <div className="max-w-md mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-2xl border border-yellow-500/30 flex items-center gap-5 pointer-events-auto">
                    <div className="w-16 h-16 bg-yellow-400 rounded-xl flex items-center justify-center text-3xl shadow-lg">
                      🏆
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">Roadmap Complete!</h3>
                      <p className="text-gray-400 text-sm">
                        You&apos;ve mastered the {roadmap.title} track.
                      </p>
                      <button
                        onClick={() => navigate("/dashboard/student/roadmaps")}
                        className="mt-2 text-yellow-400 text-xs font-bold hover:underline"
                      >
                        EXPLORE MORE ROADMAPS →
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ===== STAGE SIDEBAR ===== */}
        <AnimatePresence>
          {selectedStage !== null &&
            roadmap.stages[selectedStage] &&
            (() => {
              const stage = roadmap.stages[selectedStage];
              const p = getProgress(selectedStage, stage);
              return (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedStage(null)}
                    className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40"
                  />
                  <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 28, stiffness: 280 }}
                    className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col"
                  >
                    {/* Header */}
                    <div
                      className={`p-5 bg-gradient-to-br ${roadmap.gradient} text-white flex-shrink-0`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-4xl">{stage.icon}</span>
                          <div>
                            <p className="text-xs font-black opacity-75 uppercase tracking-wider">
                              Step {selectedStage + 1}
                            </p>
                            <h2 className="text-xl font-black leading-tight">
                              {stage.title}
                            </h2>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedStage(null)}
                          className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors flex-shrink-0"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex justify-between text-xs font-bold mb-1.5 opacity-90">
                        <span>
                          {p.done} of {p.total} topics done
                        </span>
                        <span>{p.pct}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/30 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-white rounded-full transition-all"
                          style={{ width: `${p.pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Scrollable body */}
                    <div className="flex-1 overflow-y-auto">
                      {/* How to Study */}
                      <div className="p-5 border-b border-gray-100">
                        <h3 className="font-black text-gray-900 mb-3 flex items-center gap-2 text-sm">
                          <BookOpen className="w-4 h-4 text-blue-500" />
                          How to Study This Stage
                        </h3>
                        <ul className="space-y-2">
                          {[
                            "Master 🔴 Essential topics first — they're your foundation.",
                            "Follow the resource links for structured, guided learning.",
                            "Build a small project using what you learn here.",
                            "Spend 2–4 days per essential topic before moving on.",
                            "Revisit ⭐ Recommended topics once essentials feel solid.",
                          ].map((tip, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-gray-600"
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
                        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">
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
                                className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                                  completed
                                    ? "bg-green-50 border-green-200"
                                    : "bg-white border-gray-100 hover:border-blue-200 hover:bg-blue-50/30"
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
                                        className={`text-sm font-bold ${completed ? "text-gray-400 line-through" : "text-gray-800"}`}
                                      >
                                        {topic.name}
                                      </p>
                                      <span
                                        className={`text-[8px] uppercase font-black px-1.5 py-0.5 rounded-full flex-shrink-0 ${colors.badge}`}
                                      >
                                        {topic.type}
                                      </span>
                                    </div>
                                    {topic.resources.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                                        {topic.resources.map((res, ri) => (
                                          <span
                                            key={ri}
                                            className="text-[9px] px-2 py-0.5 rounded-md border border-blue-100 bg-blue-50 text-blue-600 font-medium"
                                          >
                                            🔗 {res}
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
                  </motion.div>
                </>
              );
            })()}
        </AnimatePresence>
      </div>
    </div>
  );
}
