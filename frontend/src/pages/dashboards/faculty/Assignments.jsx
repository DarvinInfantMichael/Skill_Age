import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { LayoutDashboard, BookOpen, Users, FileText, BarChart, Settings, Plus, Calendar, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function FacultyAssignments() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/faculty' },
    { icon: BookOpen, label: 'My Courses', path: '/dashboard/faculty/courses' },
    { icon: Users, label: 'Students', path: '/dashboard/faculty/students' },
    { icon: FileText, label: 'Assignments', path: '/dashboard/faculty/assignments' },
    { icon: BarChart, label: 'Performance', path: '/dashboard/faculty/performance' },
    { icon: Settings, label: 'Settings', path: '/dashboard/faculty/settings' }
  ];

  const assignments = [
    { title: 'Neural Networks Implementation', course: 'Machine Learning', dueDate: 'Jan 25, 2026', submitted: 58, total: 65, pending: 7, status: 'active' },
    { title: 'AWS Deployment Project', course: 'Cloud Computing', dueDate: 'Jan 28, 2026', submitted: 45, total: 58, pending: 13, status: 'active' },
    { title: 'Database Normalization', course: 'Database Management', dueDate: 'Feb 1, 2026', submitted: 62, total: 72, pending: 10, status: 'active' },
    { title: 'Supervised Learning Quiz', course: 'Machine Learning', dueDate: 'Jan 20, 2026', submitted: 65, total: 65, pending: 0, status: 'completed' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Assignments 📝</h1>
            <p className="text-gray-600">Create and grade assignments</p>
          </div>
          <button className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Create Assignment
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Assignments</span>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">12</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Active</span>
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">3</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Pending Review</span>
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="text-3xl font-bold text-yellow-600">30</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Completed</span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">9</div>
          </div>
        </div>

        {/* Assignments List */}
        <div className="space-y-4">
          {assignments.map((assignment, index) => (
            <div key={index} className={`card ${assignment.status === 'completed' ? 'bg-green-50 border-2 border-green-200' : 'bg-white'}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold">{assignment.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      assignment.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {assignment.status === 'completed' ? 'Completed' : 'Active'}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">{assignment.course}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {assignment.dueDate}</span>
                    </div>
                  </div>
                </div>
                <button className="btn btn-primary text-sm">View Details</button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{assignment.submitted}</div>
                  <div className="text-sm text-gray-600">Submitted</div>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{assignment.pending}</div>
                  <div className="text-sm text-gray-600">Pending</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{assignment.total}</div>
                  <div className="text-sm text-gray-600">Total Students</div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Submission Progress</span>
                  <span className="font-semibold">{Math.round((assignment.submitted / assignment.total) * 100)}%</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                    style={{ width: `${(assignment.submitted / assignment.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
