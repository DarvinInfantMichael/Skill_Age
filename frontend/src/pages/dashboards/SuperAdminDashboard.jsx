import DashboardSidebar from '../../components/dashboard/DashboardSidebar';
import StatCard from '../../components/dashboard/StatCard';
import { 
  LayoutDashboard, Users, Building2, CreditCard, BarChart, Settings,
  TrendingUp, UserPlus, DollarSign, Activity
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function SuperAdminDashboard() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/super-admin' },
    { icon: Building2, label: 'Institutions', path: '/dashboard/super-admin/institutions' },
    { icon: Users, label: 'Users', path: '/dashboard/super-admin/users' },
    { icon: CreditCard, label: 'Subscriptions', path: '/dashboard/super-admin/subscriptions' },
    { icon: BarChart, label: 'Analytics', path: '/dashboard/super-admin/analytics' },
    { icon: Settings, label: 'Settings', path: '/dashboard/super-admin/settings' }
  ];

  const tenantData = [
    { month: 'Jan', tenants: 45 },
    { month: 'Feb', tenants: 52 },
    { month: 'Mar', tenants: 61 },
    { month: 'Apr', tenants: 73 },
    { month: 'May', tenants: 89 },
    { month: 'Jun', tenants: 105 }
  ];

  const planDistribution = [
    { name: 'Free', value: 45, color: '#94a3b8' },
    { name: 'Pro', value: 48, color: '#3b82f6' },
    { name: 'Enterprise', value: 12, color: '#8b5cf6' }
  ];

  const recentInstitutions = [
    { name: 'MIT College of Engineering', plan: 'Enterprise', users: 2500, status: 'active' },
    { name: 'Stanford University', plan: 'Pro', users: 1200, status: 'active' },
    { name: 'Harvard Business School', plan: 'Enterprise', users: 3000, status: 'active' },
    { name: 'Berkeley Institute', plan: 'Pro', users: 800, status: 'trial' },
    { name: 'Oxford College', plan: 'Free', users: 95, status: 'active' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="super-admin" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Platform Overview</h1>
          <p className="text-gray-600">Monitor and manage all institutions</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Institutions"
            value="105"
            icon={Building2}
            color="purple"
            trend={{ positive: true, value: '+16 this month' }}
          />
          <StatCard
            title="Active Users"
            value="45.2K"
            icon={Users}
            color="blue"
            trend={{ positive: true, value: '+12% growth' }}
          />
          <StatCard
            title="Monthly Revenue"
            value="$89.5K"
            icon={DollarSign}
            color="green"
            trend={{ positive: true, value: '+23% vs last month' }}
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
            <h3 className="text-xl font-bold mb-6">Tenant Growth</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={tenantData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Line type="monotone" dataKey="tenants" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-xl font-bold mb-6">Plan Distribution</h3>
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
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.color }}></div>
                  <span className="text-sm">{plan.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Institutions Table */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Recent Institutions</h3>
            <button className="btn btn-primary">
              <UserPlus className="w-4 h-4" />
              Add Institution
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Institution</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Plan</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Users</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentInstitutions.map((inst, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{inst.name}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        inst.plan === 'Enterprise' ? 'bg-purple-100 text-purple-700' :
                        inst.plan === 'Pro' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {inst.plan}
                      </span>
                    </td>
                    <td className="py-3 px-4">{inst.users.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        inst.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {inst.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
