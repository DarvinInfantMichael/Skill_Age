import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import StatCard from "../../../components/dashboard/StatCard";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Search,
  Settings,
  MessageSquare,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { recruiterService } from "../../../services/recruiterService";

export default function RecruiterDashboard() {
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplicants: 0,
    totalViews: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/recruiter" },
    { icon: Briefcase, label: "My Jobs", path: "/dashboard/recruiter/jobs" },
    { icon: Search, label: "Talent Pool", path: "/dashboard/recruiter/talent" },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/recruiter/assistant",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/recruiter/settings",
    },
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const jobsRes = await recruiterService.getMyJobs();
      const jobs = jobsRes.data.data;

      const totalApplicants = jobs.reduce(
        (sum, job) => sum + (job.applicantCount || 0),
        0,
      );

      setStats({
        activeJobs: jobs.filter((j) => j.status === "Active").length,
        totalApplicants,
        totalViews: 0,
      });

      setRecentJobs(jobs.slice(0, 5));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardSidebar role="recruiter" menuItems={menuItems} />
        <div className="dashboard-content">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading dashboard…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Recruiter Dashboard
          </h1>
          <p className="text-sm text-slate-400">
            Overview of your hiring activities
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Active Jobs"
            value={stats.activeJobs}
            icon={Briefcase}
            color="blue"
          />
          <StatCard
            title="Total Applicants"
            value={stats.totalApplicants}
            icon={Users}
            color="green"
            trend={{ positive: true, value: "View Details" }}
          />
          <StatCard
            title="Profile Views"
            value={stats.totalViews}
            icon={TrendingUp}
            color="purple"
          />
        </div>

        {/* Recent Jobs */}
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-800 mb-4">Recent Job Postings</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Job Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Applicants</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Posted Date</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job) => (
                  <tr key={job._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{job.jobTitle}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          job.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">{job.applicantCount || 0}</td>
                    <td className="py-3 px-4 text-gray-500 text-sm">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {recentJobs.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-500 text-sm">
                      No jobs posted yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
