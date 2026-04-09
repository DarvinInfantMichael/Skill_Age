import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { ChevronRight } from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { roadmaps } from "../../../constants/roadmapsData";

// ========== LISTING PAGE ==========
export default function Roadmaps() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />
      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Explore Roadmaps
          </h1>
          <p className="text-sm text-slate-400">
            Step-by-step guides to help you master your career path.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(roadmaps).map(([key, rm]) => (
            <button
              key={key}
              onClick={() => navigate(`/dashboard/student/roadmaps/${key}`)}
              className="group relative bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 text-left transition-shadow"
            >
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xl mb-3">
                {rm.emoji}
              </div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                {rm.title}
              </h3>
              <p className="text-xs text-slate-500 line-clamp-2">
                {rm.description}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs font-medium px-2 py-0.5 bg-gray-50 text-gray-500 rounded-md border border-gray-100">
                  {rm.stages.length} Stages
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-slate-600 transition-colors" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
