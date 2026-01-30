import DashboardSidebar from '../../components/dashboard/DashboardSidebar';
import StatCard from '../../components/dashboard/StatCard';
import { 
  LayoutDashboard, BookOpen, Award, Briefcase, MessageSquare, Settings,
  TrendingUp, Target, FileText, Star, Calendar, Clock, CheckCircle, AlertCircle
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function StudentDashboard() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Award, label: 'Skills & Projects', path: '/dashboard/student/skills' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Settings, label: 'Settings', path: '/dashboard/student/settings' }
  ];

  // Mock data
  const academicData = [
    { semester: 'Sem 1', cgpa: 7.8 },
    { semester: 'Sem 2', cgpa: 8.2 },
    { semester: 'Sem 3', cgpa: 8.5 },
    { semester: 'Sem 4', cgpa: 8.7 },
    { semester: 'Sem 5', cgpa: 8.9 },
    { semester: 'Sem 6', cgpa: 9.1 }
  ];

  const skillsData = [
    { skill: 'Programming', score: 85 },
    { skill: 'Communication', score: 75 },
    { skill: 'Problem Solving', score: 90 },
    { skill: 'Teamwork', score: 80 },
    { skill: 'Leadership', score: 70 }
  ];

  const radarData = [
    { subject: 'Technical', A: 85 },
    { subject: 'Soft Skills', A: 75 },
    { subject: 'Projects', A: 90 },
    { subject: 'Certifications', A: 70 },
    { subject: 'Experience', A: 65 }
  ];

  const upcomingTasks = [
    { title: 'Data Structures Assignment', due: '2 days', priority: 'high' },
    { title: 'Machine Learning Project', due: '5 days', priority: 'medium' },
    { title: 'Resume Update', due: '1 week', priority: 'low' }
  ];

  const recentAchievements = [
    { title: 'AWS Certified Developer', date: '2 days ago', icon: '🏆' },
    { title: 'Hackathon Winner', date: '1 week ago', icon: '🥇' },
    { title: 'Research Paper Published', date: '2 weeks ago', icon: '📄' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />
      
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, Alex! 👋</h1>
          <p className="text-gray-600">Here's your academic and placement overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Current CGPA"
            value="9.1"
            icon={TrendingUp}
            color="blue"
            trend={{ positive: true, value: '+0.2 from last sem' }}
          />
          <StatCard
            title="Skills Tracked"
            value="24"
            icon={Target}
            color="green"
            trend={{ positive: true, value: '+3 this month' }}
          />
          <StatCard
            title="Resume Score"
            value="87/100"
            icon={FileText}
            color="purple"
            trend={{ positive: true, value: '+5 points' }}
          />
          <StatCard
            title="Placement Readiness"
            value="82%"
            icon={Briefcase}
            color="orange"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Academic Performance Chart */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Academic Performance</h3>
              <select className="form-input w-auto">
                <option>Last 6 Semesters</option>
                <option>Last Year</option>
                <option>All Time</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={academicData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="semester" stroke="#888" />
                <YAxis domain={[0, 10]} stroke="#888" />
                <Tooltip />
                <Line type="monotone" dataKey="cgpa" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Upcoming Tasks */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Upcoming Tasks</h3>
            <div className="space-y-3">
              {upcomingTasks.map((task, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    task.priority === 'high' ? 'bg-red-500' :
                    task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}></div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{task.title}</h4>
                    <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                      <Clock className="w-3 h-3" />
                      <span>Due in {task.due}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary w-full mt-4 justify-center text-sm">
              View All Tasks
            </button>
          </div>
        </div>

        {/* Skills & Achievements */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Skills Overview */}
          <div className="card">
            <h3 className="text-xl font-bold mb-6">Skills Overview</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={skillsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="skill" stroke="#888" />
                <YAxis domain={[0, 100]} stroke="#888" />
                <Tooltip />
                <Bar dataKey="score" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Achievements */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Recent Achievements</h3>
            <div className="space-y-4">
              {recentAchievements.map((achievement, index) => (
                <div key={index} className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                  <div className="text-3xl">{achievement.icon}</div>
                  <div>
                    <h4 className="font-semibold">{achievement.title}</h4>
                    <p className="text-sm text-gray-600">{achievement.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Recommendations & Placement Readiness */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* AI Recommendations */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">AI Recommendations</h3>
            </div>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded">
                <h4 className="font-semibold text-blue-900 mb-1">Improve Data Structures Skills</h4>
                <p className="text-sm text-blue-800">Based on your recent performance, we recommend focusing on advanced tree algorithms.</p>
              </div>
              <div className="p-4 bg-green-50 border-l-4 border-green-600 rounded">
                <h4 className="font-semibold text-green-900 mb-1">Add Cloud Certifications</h4>
                <p className="text-sm text-green-800">Companies in your target list prefer candidates with AWS or Azure certifications.</p>
              </div>
              <div className="p-4 bg-purple-50 border-l-4 border-purple-600 rounded">
                <h4 className="font-semibold text-purple-900 mb-1">Update Resume Projects Section</h4>
                <p className="text-sm text-purple-800">Add your recent hackathon project to increase your resume score by 8 points.</p>
              </div>
            </div>
          </div>

          {/* Placement Readiness Radar */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Placement Readiness</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" stroke="#888" />
                <PolarRadiusAxis domain={[0, 100]} stroke="#888" />
                <Radar name="Score" dataKey="A" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="mt-4 text-center">
              <div className="text-3xl font-bold text-orange-600">82%</div>
              <p className="text-sm text-gray-600">Overall Readiness</p>
            </div>
          </div>
        </div>

        {/* AI Chatbot Widget */}
        <button className="fixed bottom-6 right-6 w-14 h-14 gradient-primary rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform">
          <MessageSquare className="w-6 h-6 text-white" />
        </button>
      </div>
    </div>
  );
}
