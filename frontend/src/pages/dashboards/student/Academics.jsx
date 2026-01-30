import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { 
  LayoutDashboard, BookOpen, Award, Briefcase, MessageSquare, Settings,
  TrendingUp, Calendar, Clock, CheckCircle, AlertCircle, Download, FileText
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Academics() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Award, label: 'Skills & Projects', path: '/dashboard/student/skills' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Settings, label: 'Settings', path: '/dashboard/student/settings' }
  ];

  const semesterData = [
    { semester: 'Sem 1', cgpa: 7.8, credits: 24 },
    { semester: 'Sem 2', cgpa: 8.2, credits: 24 },
    { semester: 'Sem 3', cgpa: 8.5, credits: 26 },
    { semester: 'Sem 4', cgpa: 8.7, credits: 26 },
    { semester: 'Sem 5', cgpa: 8.9, credits: 24 },
    { semester: 'Sem 6', cgpa: 9.1, credits: 22 }
  ];

  const currentCourses = [
    { code: 'CS401', name: 'Machine Learning', credits: 4, attendance: 92, grade: 'A', progress: 75 },
    { code: 'CS402', name: 'Cloud Computing', credits: 3, attendance: 88, grade: 'A-', progress: 70 },
    { code: 'CS403', name: 'Blockchain Technology', credits: 3, attendance: 95, grade: 'A+', progress: 80 },
    { code: 'CS404', name: 'Mobile App Development', credits: 4, attendance: 85, grade: 'B+', progress: 65 },
    { code: 'CS405', name: 'Cybersecurity', credits: 3, attendance: 90, grade: 'A', progress: 72 }
  ];

  const upcomingExams = [
    { course: 'Machine Learning', date: 'Jan 25, 2026', time: '10:00 AM', type: 'Mid-term', room: 'Hall A' },
    { course: 'Cloud Computing', date: 'Jan 28, 2026', time: '2:00 PM', type: 'Quiz', room: 'Lab 3' },
    { course: 'Blockchain Technology', date: 'Feb 2, 2026', time: '10:00 AM', type: 'Mid-term', room: 'Hall B' }
  ];

  const attendanceData = [
    { name: 'Present', value: 92, color: '#10b981' },
    { name: 'Absent', value: 8, color: '#ef4444' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />
      
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Academic Performance 📚</h1>
          <p className="text-gray-600">Track your courses, grades, and academic progress</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Current CGPA</span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600">9.1</div>
            <p className="text-xs text-green-600 mt-1">↑ +0.2 from last sem</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Total Credits</span>
              <BookOpen className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-600">146</div>
            <p className="text-xs text-gray-600 mt-1">Out of 180 required</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Attendance</span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">92%</div>
            <p className="text-xs text-green-600 mt-1">Above required 75%</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Current Semester</span>
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-600">6th</div>
            <p className="text-xs text-gray-600 mt-1">Final Year</p>
          </div>
        </div>

        {/* CGPA Trend */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-6">CGPA Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={semesterData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="semester" stroke="#888" />
              <YAxis domain={[0, 10]} stroke="#888" />
              <Tooltip />
              <Line type="monotone" dataKey="cgpa" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Current Courses */}
        <div className="card mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Current Courses (Semester 6)</h3>
            <button className="btn btn-secondary text-sm">
              <Download className="w-4 h-4" />
              Download Report
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Course Code</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Course Name</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Credits</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Attendance</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Current Grade</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Progress</th>
                </tr>
              </thead>
              <tbody>
                {currentCourses.map((course, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 font-mono text-sm">{course.code}</td>
                    <td className="py-4 px-4 font-medium">{course.name}</td>
                    <td className="py-4 px-4 text-center">{course.credits}</td>
                    <td className="py-4 px-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        course.attendance >= 90 ? 'bg-green-100 text-green-700' :
                        course.attendance >= 75 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {course.attendance}%
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                        {course.grade}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-600 w-12">{course.progress}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Exams & Attendance */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Exams */}
          <div className="lg:col-span-2 card">
            <h3 className="text-xl font-bold mb-4">Upcoming Exams</h3>
            <div className="space-y-3">
              {upcomingExams.map((exam, index) => (
                <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-lg">{exam.course}</h4>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{exam.date}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{exam.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
                        {exam.type}
                      </span>
                      <p className="text-sm text-gray-600 mt-2">Room: {exam.room}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Attendance Overview */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Overall Attendance</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {attendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {attendanceData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-semibold">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
