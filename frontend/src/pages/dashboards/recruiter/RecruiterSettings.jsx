import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Briefcase,
  Search,
  MessageSquare,
  Settings,
  User,
  Building2,
  MapPin,
  Globe,
  Phone,
  Mail,
  Save,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { recruiterService } from "../../../services/recruiterService";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/recruiter" },
  { icon: Briefcase, label: "My Jobs", path: "/dashboard/recruiter/jobs" },
  { icon: Search, label: "Talent Pool", path: "/dashboard/recruiter/talent" },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/recruiter/assistant",
  },
  { icon: Settings, label: "Settings", path: "/dashboard/recruiter/settings" },
];

export default function RecruiterSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    companyName: "",
    website: "",
    industry: "",
    description: "",
    location: "",
    size: "",
    contactEmail: "",
    contactPhone: "",
    linkedinUrl: "",
    twitterUrl: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getProfile();
      const profile = res.data.data;
      if (profile) {
        setForm({
          companyName: profile.companyName || "",
          website: profile.website || "",
          industry: profile.industry || "",
          description: profile.description || "",
          location: profile.location || "",
          size: profile.size || "",
          contactEmail: profile.contactEmail || "",
          contactPhone: profile.contactPhone || "",
          linkedinUrl: profile.linkedinUrl || "",
          twitterUrl: profile.twitterUrl || "",
        });
      }
    } catch {
      // Profile not created yet — pre-fill empty
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess("");
    setError("");
    try {
      await recruiterService.updateProfile(form);
      setSuccess("Company profile updated successfully!");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const industries = [
    "Technology",
    "Finance",
    "Healthcare",
    "Education",
    "Manufacturing",
    "Retail",
    "Consulting",
    "Media",
    "Real Estate",
    "Other",
  ];

  const sizes = ["1–10", "11–50", "51–200", "201–500", "501–1000", "1000+"];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Company Settings
          </h1>
          <p className="text-sm text-slate-400">
            Update your company profile and recruiter information
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading profile...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            {success && (
              <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span>{success}</span>
              </div>
            )}
            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Company Info */}
            <div className="card">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                <Building2 className="w-4 h-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-800">
                  Company Information
                </h2>
              </div>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Company Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={form.companyName}
                      onChange={(e) =>
                        setForm({ ...form, companyName: e.target.value })
                      }
                      placeholder="e.g. Acme Corp"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Industry *</label>
                    <select
                      className="form-input"
                      value={form.industry}
                      onChange={(e) =>
                        setForm({ ...form, industry: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Industry</option>
                      {industries.map((i) => (
                        <option key={i} value={i}>
                          {i}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Company Size</label>
                    <select
                      className="form-input"
                      value={form.size}
                      onChange={(e) =>
                        setForm({ ...form, size: e.target.value })
                      }
                    >
                      <option value="">Select Size</option>
                      {sizes.map((s) => (
                        <option key={s} value={s}>
                          {s} employees
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        className="form-input pl-10"
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                        placeholder="e.g. Bangalore, India"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="form-label">Company Description</label>
                  <textarea
                    rows={4}
                    className="form-input resize-none"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Briefly describe your company, culture, and what you offer..."
                  />
                </div>
              </div>
            </div>

            {/* Contact & Links */}
            <div className="card">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                <Globe className="w-4 h-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-800">
                  Contact &amp; Online Presence
                </h2>
              </div>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Website</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="url"
                        className="form-input pl-10"
                        value={form.website}
                        onChange={(e) =>
                          setForm({ ...form, website: e.target.value })
                        }
                        placeholder="https://yourcompany.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Contact Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        className="form-input pl-10"
                        value={form.contactEmail}
                        onChange={(e) =>
                          setForm({ ...form, contactEmail: e.target.value })
                        }
                        placeholder="hr@yourcompany.com"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Contact Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        className="form-input pl-10"
                        value={form.contactPhone}
                        onChange={(e) =>
                          setForm({ ...form, contactPhone: e.target.value })
                        }
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">LinkedIn URL</label>
                    <input
                      type="url"
                      className="form-input"
                      value={form.linkedinUrl}
                      onChange={(e) =>
                        setForm({ ...form, linkedinUrl: e.target.value })
                      }
                      placeholder="https://linkedin.com/company/..."
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Twitter/X URL</label>
                  <input
                    type="url"
                    className="form-input"
                    value={form.twitterUrl}
                    onChange={(e) =>
                      setForm({ ...form, twitterUrl: e.target.value })
                    }
                    placeholder="https://twitter.com/yourcompany"
                  />
                </div>
              </div>
            </div>

            {/* Company Profile Preview */}
            {form.companyName && (
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Profile Preview
                </h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-semibold shrink-0">
                    {form.companyName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      {form.companyName}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {form.industry} {form.size && `· ${form.size} employees`}
                    </p>
                    {form.location && (
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {form.location}
                      </p>
                    )}
                  </div>
                </div>
                {form.description && (
                  <p className="mt-3 text-xs text-slate-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {form.description}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary flex items-center gap-2 px-8"
              >
                <Save className="w-5 h-5" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
