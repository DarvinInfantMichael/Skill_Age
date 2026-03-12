import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Settings,
  MessageSquare,
  Search,
  ExternalLink,
  Globe,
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

export default function PlacementOfficerCompanies() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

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

  const companiesList = useMemo(
    () =>
      Object.values(companies).filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [companies, search],
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Companies 🏢</h1>
          <p className="text-gray-600">
            Track company partnerships, send mails, and view communication
            history
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Companies</span>
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {companiesList.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Drives</span>
              <Briefcase className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">
              {drives.length}
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Applications</span>
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">
              {drives.reduce(
                (t, d) => t + (d.stats?.totalApplications || 0),
                0,
              )}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Companies Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading companies...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companiesList.length === 0 ? (
              <div className="col-span-3 card text-center py-16">
                <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No companies yet</h3>
                <p className="text-gray-500">
                  Create placement drives to see companies here
                </p>
              </div>
            ) : (
              companiesList.map((company) => (
                <div
                  key={company.name}
                  className="card hover:shadow-xl transition-all cursor-pointer"
                  onClick={() =>
                    navigate(
                      `/dashboard/placement-officer/companies/${encodeURIComponent(
                        company.name,
                      )}`,
                    )
                  }
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
                      {company.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg truncate">
                        {company.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {company.industry}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Briefcase className="w-4 h-4" />
                      <span>
                        {company.drives.length} drive
                        {company.drives.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>
                        {company.totalApplications} total applications
                      </span>
                    </div>
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                      >
                        <Globe className="w-4 h-4" />
                        <span className="truncate">Visit Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Recent Drives */}
                  <div className="border-t pt-3">
                    <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">
                      Recent Drives
                    </p>
                    {company.drives.slice(0, 2).map((drive) => (
                      <div
                        key={drive._id}
                        className="flex items-center justify-between py-1"
                      >
                        <span className="text-sm text-gray-700 truncate">
                          {drive.jobTitle}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ml-2 shrink-0 ${
                            drive.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {drive.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
