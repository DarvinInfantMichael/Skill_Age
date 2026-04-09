import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Briefcase,
  Search,
  Settings,
  MessageSquare,
  ArrowLeft,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { recruiterService } from "../../../services/recruiterService";

export default function RecruiterJobApplicants() {
  const { id } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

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
    const fetchApplicants = async () => {
      try {
        setLoading(true);
        const res = await recruiterService.getJobApplicants(id);
        setApplicants(res.data.data);
      } catch (error) {
        console.error("Failed to fetch applicants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [id]);

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      setUpdating(appId);
      await recruiterService.updateApplicantStatus(appId, newStatus);
      // Update local state
      setApplicants((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, status: newStatus } : app,
        ),
      );
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Selected":
        return "bg-green-100 text-green-700";
      case "Shortlisted":
        return "bg-blue-100 text-blue-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Applied":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />

      <div className="dashboard-content">
        <Link
          to="/dashboard/recruiter/jobs"
          className="flex items-center gap-2 text-gray-600 mb-6 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Jobs
        </Link>

        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Job Applicants
          </h1>
          <p className="text-sm text-slate-400">
            Manage applications for this position
          </p>
        </div>

        <div className="bg-white rounded-lg shadow border overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Student Name
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">Email</th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Applied Date
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Resume
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Status
                </th>
                <th className="px-6 py-4 font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {applicants.map((app) => (
                <tr key={app._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">
                    <Link
                      to={`/dashboard/recruiter/talent/${app.student._id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {app.student.firstName} {app.student.lastName}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {app.student.email}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    {app.resumeUrl ? (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        <FileText className="w-4 h-4" /> View
                      </a>
                    ) : (
                      <span className="text-gray-400">Not provided</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleStatusUpdate(app._id, e.target.value)
                      }
                      disabled={updating === app._id}
                      className="text-sm border rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interviewing">Interviewing</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
              {applicants.length === 0 && !loading && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    No applicants yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
              <p className="mt-3 text-sm text-slate-400">Loading applicants…</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
