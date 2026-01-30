import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { LayoutDashboard, BookOpen, Users, FileText, BarChart, Settings, Plus, Calendar, Clock, Users as UsersIcon, TrendingUp } from 'lucide-react';

export default function FacultyCourses() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/faculty' },
    { icon: BookOpen, label: 'My Courses', path: '/dashboard/faculty/courses' },
    { icon: Users, label: 'Students', path: '/dashboard/faculty/students' },
    { icon: FileText, label: 'Assignments', path: '/dashboard/faculty/assignments' },
    { icon: BarChart, label: 'Performance', path: '/dashboard/faculty/performance' },
    { icon: Settings, label: 'Settings', path: '/dashboard/faculty/settings' }
  ];

  const courses = [
    {
      code: 'CS401',
      name: 'Machine Learning',
      semester: '7th Semester',
      students: 65,
      lectures: 42,
      completed: 28,
      attendance: 88,
      color: 'blue'
    },
    {
      code: 'CS402',
      name: 'Cloud Computing',
      semester: '7th Semester',
      students: 58,
      lectures: 38,
      completed: 25,
      attendance: 92,
      color: 'purple'
    },
    {
      code: 'CS301',
      name: 'Database Management',
      semester: '5th Semester',
      students: 72,
      lectures: 45,
      completed: 30,
      attendance: 85,
      color: 'green'
    }
  ];

  const upcomingClasses = [
    { course: 'Machine Learning', topic: 'Neural Networks', time: 'Today, 10:00 AM', room: 'Lab 3' },
    { course: 'Cloud Computing', topic: 'AWS Services', time: 'Tomorrow, 2:00 PM', room: 'Hall A' },
    { course: 'Database Management', topic: 'Query Optimization', time: 'Jan 20, 11:00 AM', room: 'Lab 2' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Courses 📚</h1>
            <p className="text-gray-600">Manage your courses and curriculum</p>
          </div>
          <button className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Add New Course
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Courses</span>
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">3</div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Students</span>
              <UsersIcon className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">195</div>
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
              <span className="text-gray-600 text-sm">Lectures This Week</span>
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">8</div>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {courses.map((course, index) => (
            <div key={index} className={`card bg-gradient-to-br from-${course.color}-50 to-${course.color}-100 border-2 border-${course.color}-200 hover:shadow-xl transition-all duration-300`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-sm font-mono text-gray-600 mb-1">{course.code}</div>
                  <h3 className="text-xl font-bold mb-1">{course.name}</h3>
                  <p className="text-sm text-gray-600">{course.semester}</p>
                </div>
                <button className="btn btn-secondary text-sm">Manage</button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{course.students}</div>
                  <div className="text-xs text-gray-600">Students</div>
                </div>
                <div className="p-3 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{course.attendance}%</div>
                  <div className="text-xs text-gray-600">Attendance</div>
                </div>
              </div>

              <div className="mb-2">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Course Progress</span>
                  <span className="font-semibold">{Math.round((course.completed / course.lectures) * 100)}%</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <div 
                    className={`bg-gradient-to-r from-${course.color}-500 to-${course.color}-600 h-2 rounded-full`}
                    style={{ width: `${(course.completed / course.lectures) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 mt-1">{course.completed} of {course.lectures} lectures completed</p>
              </div>
            </div>
          ))}
        </div>

        {/* Upcoming Classes */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Upcoming Classes</h3>
          <div className="space-y-3">
            {upcomingClasses.map((cls, index) => (
              <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold mb-1">{cls.course}</h4>
                  <p className="text-sm text-gray-600 mb-2">Topic: {cls.topic}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{cls.time}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{cls.room}</span>
                    </div>
                  </div>
                </div>
                <button className="btn btn-primary text-sm">Start Class</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
