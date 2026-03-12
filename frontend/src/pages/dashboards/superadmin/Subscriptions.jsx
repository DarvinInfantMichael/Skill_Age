import { useEffect, useState } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Building2,
  Users,
  Briefcase,
  CreditCard,
  BarChart,
  Settings,
  AlertCircle,
} from "lucide-react";
import { institutionService, userService } from "../../../services";

export default function SuperAdminSubscriptionsPage() {
  const [institutions, setInstitutions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard/super-admin",
    },
    {
      icon: Building2,
      label: "Institutions",
      path: "/dashboard/super-admin/institutions",
    },
    { icon: Users, label: "Users", path: "/dashboard/super-admin/users" },
    {
      icon: Briefcase,
      label: "Recruiters",
      path: "/dashboard/super-admin/recruiters",
    },
    {
      icon: CreditCard,
      label: "Subscriptions",
      path: "/dashboard/super-admin/subscriptions",
    },
    {
      icon: BarChart,
      label: "Analytics",
      path: "/dashboard/super-admin/analytics",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/super-admin/settings",
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [instRes, userRes] = await Promise.all([
          institutionService.getAll().catch(() => ({ data: { data: [] } })),
          userService.getAll().catch(() => ({ data: { data: [] } })),
        ]);
        setInstitutions(instRes.data.data || []);
        setUsers(userRes.data.data || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load subscription data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const individualStudents = users.filter(
    (u) => u.role === "student" && !u.institution,
  );

  const rows = [
    ...institutions.map((inst) => ({
      id: inst._id,
      name: inst.name,
      type: "Institution",
      plan: inst.subscriptionPlan || "basic",
      seats: inst.maxUsers || "-",
      members: users.filter(
        (u) => u.institution && u.institution._id === inst._id,
      ).length,
      status: inst.status || "active",
    })),
  ];

  if (individualStudents.length > 0) {
    rows.unshift({
      id: "individual-accounts",
      name: "Individual Accounts",
      type: "Student",
      plan: "no plan",
      seats: "-",
      members: individualStudents.length,
      status: "active",
    });
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="super-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Subscriptions</h1>
          <p className="text-gray-600">
            Track institution plans and individual student accounts
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="card text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading subscriptions...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600">No subscriptions found</p>
          </div>
        ) : (
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Account
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Type
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Plan
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Seats
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Members
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4 font-medium">{row.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {row.type}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            row.plan === "enterprise"
                              ? "bg-purple-100 text-purple-700"
                              : row.plan === "premium"
                                ? "bg-blue-100 text-blue-700"
                                : row.plan === "no plan"
                                  ? "bg-slate-100 text-slate-700"
                                  : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {row.plan === "no plan" ? "No plan" : row.plan}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {row.seats}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {row.members}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            row.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
