import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { LayoutDashboard, BookOpen, Users, FileText, BarChart, Settings, TrendingUp, TrendingDown, Award } from 'lucide-react';
import { LineChart, Line, BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function FacultyPerformance() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/faculty' },
    { icon: BookOpen, label: 'My Courses', path: '/dashboard/faculty/courses' },
    { icon: Users, label: 'Students', path: '/dashboard/faculty/students' },
    { icon: FileText, label: 'Assignments', path: '/dashboard/faculty/assignments' },
    { icon: BarChart, label: 'Performance', path: '/dashboard/faculty/performance' },
    { icon: Settings, label: 'Settings', path: '/dashboard/faculty/settings' }
  ];

  const performanceData = [
    { month: 'Aug', avgScore: 75 },
    { month: 'Sep', avgScore: 78 },
    { month: 'Oct', avgScore: 82 },
    { month: 'Nov', avgScore: 85 },
    { month: 'Dec', avgScore: 87 },
    { month: 'Jan', avgScore: 88 }
  ];

  const coursePerformance = [
    { course: 'Machine Learning', avgScore: 88, passRate: 95 },
    { course: 'Cloud Computing', avgScore: 85, passRate: 92 },
    { course: 'Database Management', avgScore: 82, passRate: 90 }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Performance Analytics 📊</h1>
          <p className="text-gray-600">Track student performance and insights</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Avg. Class Score</span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">88%</div>
            <p className="text-xs text-green-600 mt-1">↑ +3% from last month</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Pass Rate</span>
              <Award className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">92%</div>
            <p className="text-xs text-green-600 mt-1">↑ +2% from last month</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Top Performers</span>
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">42</div>
            <p className="text-xs text-gray-600 mt-1">Students above 90%</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Need Attention</span>
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">8</div>
            <p className="text-xs text-gray-600 mt-1">Students below 60%</p>
          </div>
        </div>

        {/* Performance Trend */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-6">Class Performance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#888" />
              <YAxis domain={[0, 100]} stroke="#888" />
              <Tooltip />
              <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Course-wise Performance */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Course-wise Performance</h3>
          <div className="space-y-6">
            {coursePerformance.map((course, index) => (
              <div key={index} className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                <h4 className="font-bold text-lg mb-4">{course.course}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-2">Average Score</div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                          style={{ width: `${course.avgScore}%` }}
                        ></div>
                      </div>
                      <span className="text-lg font-bold text-blue-600">{course.avgScore}%</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-2">Pass Rate</div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full"
                          style={{ width: `${course.passRate}%` }}
                        ></div>
                      </div>
                      <span className="text-lg font-bold text-green-600">{course.passRate}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
