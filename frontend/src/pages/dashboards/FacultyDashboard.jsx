import DashboardSidebar from '../../components/dashboard/DashboardSidebar';
import StatCard from '../../components/dashboard/StatCard';
import { 
  LayoutDashboard, BookOpen, Users, FileText, BarChart, Settings,
  TrendingUp, Award, Clock, CheckCircle
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function FacultyDashboard() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/faculty' },
    { icon: BookOpen, label: 'My Courses', path: '/dashboard/faculty/courses' },
    { icon: Users, label: 'Students', path: '/dashboard/faculty/students' },
    { icon: FileText, label: 'Assignments', path: '/dashboard/faculty/assignments' },
    { icon: BarChart, label: 'Performance', path: '/dashboard/faculty/performance' },
    { icon: Settings, label: 'Settings', path: '/dashboard/faculty/settings' }
  ];

  const coursePerformance = [
    { course: 'Data Structures', avg: 8.5 },
    { course: 'Algorithms', avg: 8.2 },
    { course: 'Database Systems', avg: 7.9 },
    { course: 'Web Dev', avg: 8.8 }
  ];

  const recentSubmissions = [
    { student: 'Alex Johnson', assignment: 'DS Assignment 3', score: 95, status: 'Graded' },
    { student: 'Sarah Williams', assignment: 'Algo Project', score: null, status: 'Pending' },
    { student: 'Michael Brown', assignment: 'DB Quiz 2', score: 88, status: 'Graded' },
    { student: 'Emily Davis', assignment: 'Web Dev Final', score: null, status: 'Pending' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome, Prof. Smith! 👨‍🏫</h1>
          <p className="text-gray-600">Computer Science Department</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Active Courses"
            value="4"
            icon={BookOpen}
            color="green"
          />
          <StatCard
            title="Total Students"
            value="156"
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Pending Reviews"
            value="12"
            icon={Clock}
            color="orange"
          />
          <StatCard
            title="Avg Class Performance"
            value="8.4"
            icon={TrendingUp}
            color="purple"
            trend={{ positive: true, value: '+0.3 this sem' }}
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-xl font-bold mb-6">Course Performance Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={coursePerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="course" stroke="#888" />
                <YAxis domain={[0, 10]} stroke="#888" />
                <Tooltip />
                <Bar dataKey="avg" fill="#10b981" radius={[8, 8, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-xl font-bold mb-4">AI Performance Insights</h3>
            <div className="space-y-3">
              <div className="p-4 bg-green-50 border-l-4 border-green-600 rounded">
                <h4 className="font-semibold text-green-900 mb-1">Excellent Progress in Web Dev</h4>
                <p className="text-sm text-green-800">Students showing 15% improvement in practical assignments.</p>
              </div>
              <div className="p-4 bg-yellow-50 border-l-4 border-yellow-600 rounded">
                <h4 className="font-semibold text-yellow-900 mb-1">Focus Area: Database Concepts</h4>
                <p className="text-sm text-yellow-800">Consider additional tutorials on normalization and indexing.</p>
              </div>
              <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded">
                <h4 className="font-semibold text-blue-900 mb-1">Student Engagement High</h4>
                <p className="text-sm text-blue-800">92% attendance rate across all courses. Keep it up!</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Recent Submissions</h3>
            <button className="btn btn-primary">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Student</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Assignment</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Score</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentSubmissions.map((sub, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{sub.student}</td>
                    <td className="py-3 px-4">{sub.assignment}</td>
                    <td className="py-3 px-4 font-semibold">{sub.score || '-'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        sub.status === 'Graded' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                        {sub.status === 'Pending' ? 'Grade' : 'View'}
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
