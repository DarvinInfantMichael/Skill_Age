import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Settings,
  MessageSquare,
  ExternalLink,
  Globe,
  Send,
  Calendar,
  User,
  Mail,
  ArrowLeft,
} from "lucide-react";
import { placementDriveService } from "../../../services";

const menuItems = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    path: "/dashboard/placement-officer",
  },
  {
    icon: Users,
    label: "Students",
    path: "/dashboard/placement-officer/students",
  },
  {
    icon: Briefcase,
    label: "Placement Drives",
    path: "/dashboard/placement-officer/drives",
  },
  {
    icon: Building2,
    label: "Companies",
    path: "/dashboard/placement-officer/companies",
  },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/placement-officer/assistant",
  },
  {
    icon: Settings,
    label: "Settings",
    path: "/dashboard/placement-officer/settings",
  },
];

export default function PlacementOfficerCompanyDetails() {
  const navigate = useNavigate();
  const { companyName } = useParams();

  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [mailHistory, setMailHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [sendingMail, setSendingMail] = useState(false);
  const [mailForm, setMailForm] = useState({
    toEmail: "",
    subject: "",
    body: "",
  });
  const [message, setMessage] = useState({ type: "", text: "" });

  const selectedCompanyName = companyName
    ? decodeURIComponent(companyName)
    : "";

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const res = await placementDriveService.getInstitutionDrives();
      setDrives(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMailHistory = useCallback(async (name) => {
    try {
      setHistoryLoading(true);
      const res = await placementDriveService.getCompanyMails(name);
      setMailHistory(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch company mails:", err);
      setMailHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const handleSendMail = async (e) => {
    e.preventDefault();
    if (!selectedCompany) return;

    if (!mailForm.toEmail || !mailForm.subject || !mailForm.body) {
      setMessage({
        type: "error",
        text: "Please fill recipient email, subject, and message.",
      });
      return;
    }

    try {
      setSendingMail(true);
      setMessage({ type: "", text: "" });
      const res = await placementDriveService.sendCompanyMail(
        selectedCompany.name,
        {
          toEmail: mailForm.toEmail,
          subject: mailForm.subject,
          body: mailForm.body,
        },
      );

      const created = res.data?.data;
      if (created) {
        setMailHistory((prev) => [created, ...prev]);
      }
      setMailForm((prev) => ({ ...prev, subject: "", body: "" }));
      setMessage({ type: "success", text: "Mail sent successfully." });
    } catch (err) {
      const errMsg =
        err?.response?.data?.message || "Failed to send mail to company.";
      setMessage({ type: "error", text: errMsg });
    } finally {
      setSendingMail(false);
    }
  };

  const companies = useMemo(() => {
    const grouped = {};
    drives.forEach((drive) => {
      if (!grouped[drive.companyName]) {
        grouped[drive.companyName] = {
          name: drive.companyName,
          industry: drive.industry || "Technology",
          website: drive.companyWebsite,
          contactName: drive.contactPerson?.name || "",
          contactEmail: drive.contactPerson?.email || "",
          contactPhone: drive.contactPerson?.phone || "",
          companyDescription: drive.companyDescription || "",
          locations: drive.locations || [],
          drives: [],
          totalApplications: 0,
        };
      }
      grouped[drive.companyName].drives.push(drive);
      grouped[drive.companyName].totalApplications +=
        drive.stats?.totalApplications || 0;
    });
    return grouped;
  }, [drives]);

  useEffect(() => {
    if (!selectedCompanyName) return;

    const company = companies[selectedCompanyName];
    if (!company) {
      setSelectedCompany(null);
      return;
    }

    setSelectedCompany(company);
    setMessage({ type: "", text: "" });
    setMailForm((prev) => ({
      ...prev,
      toEmail: company.contactEmail || prev.toEmail || "",
    }));
    fetchMailHistory(company.name);
  }, [selectedCompanyName, companies, fetchMailHistory]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate("/dashboard/placement-officer/companies")}
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Companies
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading company details...</p>
          </div>
        ) : !selectedCompany ? (
          <div className="card text-center py-12">
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Company not found
            </h2>
            <p className="text-gray-600">
              This company is not available in your institution drives.
            </p>
          </div>
        ) : (
          <>
            <div className="card mb-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">
                    {selectedCompany.name}
                  </h1>
                  <p className="text-gray-600 mt-1">
                    {selectedCompany.industry}
                  </p>
                  {selectedCompany.companyDescription && (
                    <p className="text-sm text-gray-600 mt-3 max-w-3xl">
                      {selectedCompany.companyDescription}
                    </p>
                  )}
                </div>
                {selectedCompany.website && (
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
                  >
                    <Globe className="w-4 h-4" />
                    Open company website
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="text-xs text-gray-500 uppercase">Drives</p>
                  <p className="text-xl font-semibold text-gray-900 mt-1">
                    {selectedCompany.drives.length}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="text-xs text-gray-500 uppercase">
                    Applications
                  </p>
                  <p className="text-xl font-semibold text-gray-900 mt-1">
                    {selectedCompany.totalApplications}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="text-xs text-gray-500 uppercase">Contact</p>
                  <p className="text-sm font-medium text-gray-900 mt-1 truncate">
                    {selectedCompany.contactName || "Not set"}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="text-xs text-gray-500 uppercase">Locations</p>
                  <p className="text-sm font-medium text-gray-900 mt-1 truncate">
                    {selectedCompany.locations.length > 0
                      ? selectedCompany.locations.join(", ")
                      : "Not set"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Send Mail
                </h3>
                <form className="space-y-4" onSubmit={handleSendMail}>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      To (company email)
                    </label>
                    <input
                      type="email"
                      value={mailForm.toEmail}
                      onChange={(e) =>
                        setMailForm((prev) => ({
                          ...prev,
                          toEmail: e.target.value,
                        }))
                      }
                      placeholder="hr@company.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={mailForm.subject}
                      onChange={(e) =>
                        setMailForm((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      placeholder="Placement drive follow-up"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Message
                    </label>
                    <textarea
                      rows={6}
                      value={mailForm.body}
                      onChange={(e) =>
                        setMailForm((prev) => ({
                          ...prev,
                          body: e.target.value,
                        }))
                      }
                      placeholder="Write your message to the company..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {message.text && (
                    <div
                      className={`rounded-lg px-3 py-2 text-sm ${
                        message.type === "success"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {message.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sendingMail}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg"
                  >
                    <Send className="w-4 h-4" />
                    {sendingMail ? "Sending..." : "Send Mail"}
                  </button>
                </form>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Sent Mail History
                </h3>
                {historyLoading ? (
                  <p className="text-sm text-gray-500">
                    Loading mail history...
                  </p>
                ) : mailHistory.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No mails sent to this company yet.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                    {mailHistory.map((mail) => (
                      <div
                        key={mail._id}
                        className="border border-gray-200 rounded-lg p-3"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <p className="font-medium text-gray-900">
                            {mail.subject}
                          </p>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              mail.status === "sent"
                                ? "bg-green-100 text-green-700"
                                : mail.status === "failed"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {mail.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 flex flex-wrap items-center gap-3 mb-2">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {mail.toEmail}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {mail.sentBy?.firstName
                              ? `${mail.sentBy.firstName} ${mail.sentBy.lastName || ""}`.trim()
                              : "Placement Cell"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(mail.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {mail.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
