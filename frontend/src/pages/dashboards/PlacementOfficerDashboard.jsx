import DashboardSidebar from '../../components/dashboard/DashboardSidebar';
import StatCard from '../../components/dashboard/StatCard';
import { 
  LayoutDashboard, Users, Briefcase, Building2, FileText, Settings,
  TrendingUp, UserCheck, Award, Calendar
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function PlacementOfficerDashboard() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/placement-officer' },
    { icon: Users, label: 'Students', path: '/dashboard/placement-officer/students' },
    { icon: Briefcase, label: 'Placement Drives', path: '/dashboard/placement-officer/drives' },
    { icon: Building2, label: 'Companies', path: '/dashboard/placement-officer/companies' },
    { icon: FileText, label: 'Resumes', path: '/dashboard/placement-officer/resumes' },
    { icon: Settings, label: 'Settings', path: '/dashboard/placement-officer/settings' }
  ];

  const placementTrend = [
    { month: 'Aug', placed: 12 },
    { month: 'Sep', placed: 28 },
    { month: 'Oct', placed: 45 },
    { month: 'Nov', placed: 67 },
    { month: 'Dec', placed: 89 },
    { month: 'Jan', placed: 112 }
  ];

  const departmentPlacement = [
    { dept: 'CS', rate: 95 },
    { dept: 'IT', rate: 92 },
    { dept: 'ECE', rate: 85 },
    { dept: 'Mech', rate: 78 },
    { dept: 'Civil', rate: 72 }
  ];

  const upcomingDrives = [
    { company: 'Google', date: 'Jan 25, 2026', positions: 15, status: 'Scheduled' },
    { company: 'Microsoft', date: 'Jan 28, 2026', positions: 20, status: 'Scheduled' },
    { company: 'Amazon', date: 'Feb 2, 2026', positions: 25, status: 'Confirmed' },
    { company: 'Meta', date: 'Feb 5, 2026', positions: 10, status: 'Pending' }
  ];

  const eligibleStudents = [
    { name: 'Alex Johnson', dept: 'CS', cgpa: 9.1, resume: 87, readiness: 92 },
    { name: 'Michael Brown', dept: 'IT', cgpa: 9.3, resume: 90, readiness: 95 },
    { name: 'Sarah Williams', dept: 'ECE', cgpa: 8.8, resume: 85, readiness: 88 },
    { name: 'Emily Davis', dept: 'CS', cgpa: 8.5, resume: 82, readiness: 85 }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Placement Management</h1>
          <p className="text-gray-600">Track and manage student placements</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Students Placed"
            value="112"
            icon={UserCheck}
            color="green"
            trend={{ positive: true, value: '+23 this month' }}
          />
          <StatCard
            title="Placement Rate"
            value="87%"
            icon={TrendingUp}
            color="blue"
            trend={{ positive: true, value: '+5% vs target' }}
          />
          <StatCard
            title="Active Companies"
            value="45"
            icon={Building2}
            color="purple"
          />
          <StatCard
            title="Upcoming Drives"
            value="8"
            icon={Calendar}
            color="orange"
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-xl font-bold mb-6">Placement Trend (2025-26)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={placementTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Line type="monotone" dataKey="placed" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-xl font-bold mb-6">Department-wise Placement Rate</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={departmentPlacement}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="dept" stroke="#888" />
                <YAxis domain={[0, 100]} stroke="#888" />
                <Tooltip />
                <Bar dataKey="rate" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Drives */}
        <div className="card mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Upcoming Placement Drives</h3>
            <button className="btn btn-primary">Schedule New Drive</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Company</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Positions</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {upcomingDrives.map((drive, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{drive.company}</td>
                    <td className="py-3 px-4">{drive.date}</td>
                    <td className="py-3 px-4">{drive.positions}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        drive.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
                        drive.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {drive.status}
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

        {/* Top Eligible Students */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Top Eligible Students</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Department</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">CGPA</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Resume Score</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Readiness</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {eligibleStudents.map((student, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{student.name}</td>
                    <td className="py-3 px-4">{student.dept}</td>
                    <td className="py-3 px-4 font-semibold">{student.cgpa}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${student.resume}%` }}></div>
                        </div>
                        <span className="text-sm font-medium">{student.resume}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        student.readiness >= 90 ? 'bg-green-100 text-green-700' :
                        student.readiness >= 80 ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {student.readiness}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                        View Profile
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
