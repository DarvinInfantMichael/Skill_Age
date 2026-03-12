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

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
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
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-bold mb-4">Recent Job Postings</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-gray-500 text-sm">
                  <th className="pb-3 font-medium">Job Title</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Applicants</th>
                  <th className="pb-3 font-medium">Posted Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentJobs.map((job) => (
                  <tr key={job._id}>
                    <td className="py-3 font-medium">{job.jobTitle}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          job.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3">{job.applicantCount || 0}</td>
                    <td className="py-3 text-gray-500">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {recentJobs.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-4 text-center text-gray-500">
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
