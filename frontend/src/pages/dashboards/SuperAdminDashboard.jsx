import { useState, useEffect } from "react";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import StatCard from "../../components/dashboard/StatCard";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  CreditCard,
  BarChart,
  Settings,
  TrendingUp,
  UserPlus,
  DollarSign,
  Activity,
} from "lucide-react";
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { institutionService, userService } from "../../services";

export default function SuperAdminDashboard() {
  const [institutions, setInstitutions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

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
    fetchData();
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

  // Build plan distribution from institutions
  const planMap = {};
  institutions.forEach((i) => {
    const plan = i.subscriptionPlan || "basic";
    planMap[plan] = (planMap[plan] || 0) + 1;
  });
  const planColors = {
    basic: "#94a3b8",
    premium: "#3b82f6",
    enterprise: "#8b5cf6",
    free: "#6b7280",
  };
  const planDistribution = Object.entries(planMap).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: planColors[name] || "#3b82f6",
  }));

  const activeInst = institutions.filter((i) => i.status === "active").length;
  const totalUsers = users.length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="super-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Platform Overview
          </h1>
          <p className="text-sm text-slate-400">
            Monitor and manage all institutions
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-400">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Institutions"
                value={institutions.length}
                icon={Building2}
                color="purple"
              />
              <StatCard
                title="Active Users"
                value={totalUsers}
                icon={Users}
                color="blue"
              />
              <StatCard
                title="Active Institutions"
                value={activeInst}
                icon={TrendingUp}
                color="green"
              />
              <StatCard
                title="Platform Uptime"
                value="99.9%"
                icon={Activity}
                color="cyan"
              />
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Users by Role
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart
                    data={[
                      {
                        role: "Students",
                        count: users.filter((u) => u.role === "student").length,
                      },
                      {
                        role: "Faculty",
                        count: users.filter((u) => u.role === "faculty").length,
                      },
                      {
                        role: "Inst. Admins",
                        count: users.filter(
                          (u) => u.role === "institutionadmin",
                        ).length,
                      },
                      {
                        role: "Super Admins",
                        count: users.filter((u) => u.role === "superadmin")
                          .length,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="role" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Plan Distribution
                </h3>
                {planDistribution.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={planDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {planDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 mt-4">
                      {planDistribution.map((plan, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: plan.color }}
                          ></div>
                          <span className="text-sm">
                            {plan.name} ({plan.value})
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No institutions yet
                  </div>
                )}
              </div>
            </div>

            {/* Institutions Table */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-semibold text-slate-800">
                  All Institutions
                </h3>
                <button
                  onClick={() =>
                    (window.location.href =
                      "/dashboard/super-admin/institutions")
                  }
                  className="btn btn-primary"
                >
                  <UserPlus className="w-4 h-4" />
                  Manage
                </button>
              </div>
              {institutions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Institution
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Code
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Plan
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Max Users
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {institutions.map((inst) => (
                        <tr
                          key={inst._id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 font-medium">{inst.name}</td>
                          <td className="py-3 px-4 font-mono text-sm">
                            {inst.code}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                inst.subscriptionPlan === "premium"
                                  ? "bg-blue-100 text-blue-700"
                                  : inst.subscriptionPlan === "enterprise"
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {inst.subscriptionPlan || "basic"}
                            </span>
                          </td>
                          <td className="py-3 px-4">{inst.maxUsers || "-"}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                inst.status === "active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {inst.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No institutions yet
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
