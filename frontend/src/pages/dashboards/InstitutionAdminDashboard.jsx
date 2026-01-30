import DashboardSidebar from '../../components/dashboard/DashboardSidebar';
import StatCard from '../../components/dashboard/StatCard';
import { 
  LayoutDashboard, Users, BookOpen, Building2, BarChart, Settings,
  GraduationCap, TrendingUp, UserCheck, Award
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function InstitutionAdminDashboard() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/institution-admin' },
    { icon: Users, label: 'Students', path: '/dashboard/institution-admin/students' },
    { icon: UserCheck, label: 'Faculty', path: '/dashboard/institution-admin/faculty' },
    { icon: Building2, label: 'Departments', path: '/dashboard/institution-admin/departments' },
    { icon: BookOpen, label: 'Courses', path: '/dashboard/institution-admin/courses' },
    { icon: BarChart, label: 'Analytics', path: '/dashboard/institution-admin/analytics' },
    { icon: Settings, label: 'Settings', path: '/dashboard/institution-admin/settings' }
  ];

  const departmentPerformance = [
    { dept: 'Computer Science', avg: 8.5 },
    { dept: 'Electronics', avg: 8.2 },
    { dept: 'Mechanical', avg: 7.9 },
    { dept: 'Civil', avg: 8.0 },
    { dept: 'IT', avg: 8.7 }
  ];

  const recentStudents = [
    { name: 'Alex Johnson', dept: 'CS', year: '4th Year', cgpa: 9.1, status: 'Excellent' },
    { name: 'Sarah Williams', dept: 'ECE', year: '3rd Year', cgpa: 8.8, status: 'Good' },
    { name: 'Michael Brown', dept: 'IT', year: '4th Year', cgpa: 9.3, status: 'Excellent' },
    { name: 'Emily Davis', dept: 'Mech', year: '2nd Year', cgpa: 7.5, status: 'Average' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="institution-admin" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">MIT College of Engineering</h1>
          <p className="text-gray-600">Institution Overview & Management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Students"
            value="2,450"
            icon={GraduationCap}
            color="blue"
            trend={{ positive: true, value: '+125 this year' }}
          />
          <StatCard
            title="Faculty Members"
            value="180"
            icon={UserCheck}
            color="green"
          />
          <StatCard
            title="Departments"
            value="8"
            icon={Building2}
            color="purple"
          />
          <StatCard
            title="Avg Placement Rate"
            value="87%"
            icon={TrendingUp}
            color="orange"
            trend={{ positive: true, value: '+5% vs last year' }}
          />
        </div>

        {/* Charts and Tables */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-xl font-bold mb-6">Department Performance (Avg CGPA)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={departmentPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="dept" stroke="#888" />
                <YAxis domain={[0, 10]} stroke="#888" />
                <Tooltip />
                <Bar dataKey="avg" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-xl font-bold mb-4">AI Insights</h3>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded">
                <h4 className="font-semibold text-blue-900 mb-1">Strong Performance in IT Dept</h4>
                <p className="text-sm text-blue-800">IT department shows 12% improvement in CGPA this semester.</p>
              </div>
              <div className="p-4 bg-yellow-50 border-l-4 border-yellow-600 rounded">
                <h4 className="font-semibold text-yellow-900 mb-1">Attention Needed: Mechanical</h4>
                <p className="text-sm text-yellow-800">Consider additional support for struggling students in Mechanical dept.</p>
              </div>
              <div className="p-4 bg-green-50 border-l-4 border-green-600 rounded">
                <h4 className="font-semibold text-green-900 mb-1">Placement Success</h4>
                <p className="text-sm text-green-800">87% placement rate exceeds target by 7%. Great job!</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Students */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Top Performing Students</h3>
            <button className="btn btn-primary">View All Students</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Department</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Year</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">CGPA</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((student, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{student.name}</td>
                    <td className="py-3 px-4">{student.dept}</td>
                    <td className="py-3 px-4">{student.year}</td>
                    <td className="py-3 px-4 font-semibold">{student.cgpa}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        student.status === 'Excellent' ? 'bg-green-100 text-green-700' :
                        student.status === 'Good' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {student.status}
                      </span>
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
