import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { ChevronRight } from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import { roadmaps } from "../../../constants/roadmapsData";

// ========== LISTING PAGE ==========
export default function Roadmaps() {
  const navigate = useNavigate();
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
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-5xl sm:text-7xl font-black mb-4 text-gray-900 tracking-tight">
              Explore Roadmaps 🗺️
            </h1>
            <p className="text-gray-400 text-lg sm:text-xl font-medium mb-12 max-w-2xl">
              Step-by-step guides to help you master your career path and stay ahead in 2026.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(roadmaps).map(([key, rm]) => (
                <motion.button
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  key={key}
                  onClick={() => navigate(`/dashboard/student/roadmaps/${key}`)}
                  className="group relative bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl hover:border-blue-200 text-left transition-all"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${rm.gradient} flex items-center justify-center text-3xl shadow-sm mb-4 group-hover:scale-110 transition-transform`}
                  >
                    {rm.emoji}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{rm.title}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2">{rm.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-semibold px-2 py-1 bg-gray-50 text-gray-600 rounded-md border border-gray-100">
                      {rm.stages.length} Stages
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
