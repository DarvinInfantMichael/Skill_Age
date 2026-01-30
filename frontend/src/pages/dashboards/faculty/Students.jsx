import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { LayoutDashboard, BookOpen, Users, FileText, BarChart, Settings, Search, Download, Mail, Phone, Award, TrendingUp } from 'lucide-react';

export default function FacultyStudents() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/faculty' },
    { icon: BookOpen, label: 'My Courses', path: '/dashboard/faculty/courses' },
    { icon: Users, label: 'Students', path: '/dashboard/faculty/students' },
    { icon: FileText, label: 'Assignments', path: '/dashboard/faculty/assignments' },
    { icon: BarChart, label: 'Performance', path: '/dashboard/faculty/performance' },
    { icon: Settings, label: 'Settings', path: '/dashboard/faculty/settings' }
  ];

  const students = [
    { name: 'Alex Smith', roll: 'CS2021001', course: 'Machine Learning', cgpa: 9.1, attendance: 92, performance: 'Excellent' },
    { name: 'Sarah Johnson', roll: 'CS2021002', course: 'Machine Learning', cgpa: 8.8, attendance: 88, performance: 'Good' },
    { name: 'Mike Brown', roll: 'CS2021003', course: 'Cloud Computing', cgpa: 8.5, attendance: 85, performance: 'Good' },
    { name: 'Emily Davis', roll: 'CS2021004', course: 'Cloud Computing', cgpa: 9.3, attendance: 95, performance: 'Excellent' },
    { name: 'John Wilson', roll: 'CS2021005', course: 'Database Management', cgpa: 8.2, attendance: 80, performance: 'Average' },
    { name: 'Lisa Anderson', roll: 'CS2021006', course: 'Database Management', cgpa: 8.9, attendance: 90, performance: 'Good' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Students 👨‍🎓</h1>
            <p className="text-gray-600">View and manage student information</p>
          </div>
          <button className="btn btn-primary">
            <Download className="w-5 h-5" />
            Export Data
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Students</span>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">195</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Avg. CGPA</span>
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">8.8</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Avg. Attendance</span>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">88%</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Top Performers</span>
              <Award className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">42</div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="card mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="Search by name or roll number..." className="form-input pl-11 w-full" />
            </div>
            <select className="form-input w-48">
              <option>All Courses</option>
              <option>Machine Learning</option>
              <option>Cloud Computing</option>
              <option>Database Management</option>
            </select>
            <select className="form-input w-48">
              <option>All Performance</option>
              <option>Excellent</option>
              <option>Good</option>
              <option>Average</option>
            </select>
          </div>
        </div>

        {/* Students Table */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Student List</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Student Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Roll Number</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Course</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">CGPA</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Attendance</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Performance</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-medium">{student.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono text-sm">{student.roll}</td>
                    <td className="py-4 px-4">{student.course}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                        {student.cgpa}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        student.attendance >= 90 ? 'bg-green-100 text-green-700' :
                        student.attendance >= 75 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {student.attendance}%
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        student.performance === 'Excellent' ? 'bg-green-100 text-green-700' :
                        student.performance === 'Good' ? 'bg-blue-100 text-blue-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {student.performance}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button className="p-2 hover:bg-blue-50 rounded-lg transition-colors" title="Email">
                          <Mail className="w-4 h-4 text-blue-600" />
                        </button>
                        <button className="p-2 hover:bg-green-50 rounded-lg transition-colors" title="Call">
                          <Phone className="w-4 h-4 text-green-600" />
                        </button>
                      </div>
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
