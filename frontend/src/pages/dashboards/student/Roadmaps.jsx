import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { ChevronRight, Clock, BarChart2, CheckCircle } from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { roadmaps } from "../../../constants/roadmapsData";
import { profileService } from "../../../services";

const difficultyColor = {
  Beginner: "bg-green-100 text-green-700",
  Intermediate: "bg-amber-100 text-amber-700",
  Advanced: "bg-red-100 text-red-700",
};

export default function Roadmaps() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState({});
  const [selectedTrack, setSelectedTrack] = useState(null);

  useEffect(() => {
    profileService.getRoadmapProgress().then((res) => {
      const data = res.data?.data || {};
      setProgress(data.completedTopics || {});
      setSelectedTrack(data.selectedTrack || null);
    }).catch(() => {});
  }, []);

  const getTrackProgress = (key, rm) => {
    let total = 0, done = 0;
    rm.stages.forEach((stage, si) => {
      stage.topics.forEach((_, ti) => {
        total++;
        if (progress[`${key}-${si}-${ti}`]) done++;
      });
    });
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Career Roadmaps</h1>
          <p className="text-sm text-slate-400">
            Step-by-step guides to master your target career path. Pick a track and start learning.
          </p>
        </div>

        {selectedTrack && (
          <div className="mb-6 flex items-center gap-3 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3">
            <span className="text-xl">{roadmaps[selectedTrack]?.emoji}</span>
            <div className="flex-1">
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">Currently Learning</p>
              <p className="text-sm font-semibold text-slate-800">{roadmaps[selectedTrack]?.title}</p>
            </div>
            <button
              onClick={() => navigate(`/dashboard/student/roadmaps/${selectedTrack}`)}
              className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
            >
              Continue <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(roadmaps).map(([key, rm]) => {
            const { done, total, pct } = getTrackProgress(key, rm);
            const isActive = selectedTrack === key;
            return (
              <button
                key={key}
                onClick={() => navigate(`/dashboard/student/roadmaps/${key}`)}
                className={`group relative bg-white p-5 rounded-xl border-2 text-left transition-all hover:shadow-md ${
                  isActive ? "border-indigo-400 shadow-sm" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                {isActive && (
                  <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                    <CheckCircle className="w-3 h-3" /> Active
                  </span>
                )}
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xl mb-3">
                  {rm.emoji}
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{rm.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{rm.description}</p>

                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${difficultyColor[rm.difficulty] || "bg-gray-100 text-gray-600"}`}>
                    {rm.difficulty}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Clock className="w-3 h-3" /> {rm.duration}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                    <BarChart2 className="w-3 h-3" /> {rm.stages.length} stages
                  </span>
                </div>

                {done > 0 ? (
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>{done}/{total} topics</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Not started</span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-slate-600 transition-colors" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
