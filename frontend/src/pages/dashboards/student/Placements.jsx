import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { 
  LayoutDashboard, BookOpen, Award, Briefcase, MessageSquare, Settings, FileText,
  Building2, MapPin, DollarSign, Calendar, Clock, Users, TrendingUp, CheckCircle, XCircle
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Placements() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Award, label: 'Skills & Projects', path: '/dashboard/student/skills' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Settings, label: 'Settings', path: '/dashboard/student/settings' }
  ];

  const stats = [
    { label: 'Applications Sent', value: '12', icon: Briefcase, color: 'blue', trend: '+3 this week' },
    { label: 'Interviews Scheduled', value: '5', icon: Calendar, color: 'purple', trend: '2 upcoming' },
    { label: 'Offers Received', value: '2', icon: CheckCircle, color: 'green', trend: '1 pending' },
    { label: 'Avg. Package', value: '₹12L', icon: DollarSign, color: 'orange', trend: 'Expected' }
  ];

  const activeJobs = [
    {
      company: 'Google',
      logo: '🔵',
      position: 'Software Engineer Intern',
      location: 'Bangalore, India',
      package: '₹15 LPA',
      type: 'Full-time',
      deadline: 'Jan 25, 2026',
      status: 'Applied',
      matchScore: 92
    },
    {
      company: 'Microsoft',
      logo: '🟦',
      position: 'Cloud Developer',
      location: 'Hyderabad, India',
      package: '₹18 LPA',
      type: 'Full-time',
      deadline: 'Jan 28, 2026',
      status: 'Interview Scheduled',
      matchScore: 88
    },
    {
      company: 'Amazon',
      logo: '🟠',
      position: 'SDE-1',
      location: 'Bangalore, India',
      package: '₹16 LPA',
      type: 'Full-time',
      deadline: 'Feb 1, 2026',
      status: 'Applied',
      matchScore: 85
    },
    {
      company: 'Flipkart',
      logo: '🔷',
      position: 'Frontend Developer',
      location: 'Bangalore, India',
      package: '₹12 LPA',
      type: 'Full-time',
      deadline: 'Feb 5, 2026',
      status: 'Shortlisted',
      matchScore: 90
    }
  ];

  const upcomingInterviews = [
    {
      company: 'Microsoft',
      position: 'Cloud Developer',
      date: 'Jan 22, 2026',
      time: '10:00 AM',
      type: 'Technical Round',
      mode: 'Virtual'
    },
    {
      company: 'Flipkart',
      position: 'Frontend Developer',
      date: 'Jan 24, 2026',
      time: '2:00 PM',
      type: 'HR Round',
      mode: 'In-person'
    }
  ];

  const applicationTrend = [
    { month: 'Aug', applications: 2 },
    { month: 'Sep', applications: 4 },
    { month: 'Oct', applications: 6 },
    { month: 'Nov', applications: 8 },
    { month: 'Dec', applications: 10 },
    { month: 'Jan', applications: 12 }
  ];

  const recommendedJobs = [
    { company: 'Adobe', position: 'UI/UX Developer', package: '₹14 LPA', match: 87 },
    { company: 'Salesforce', position: 'Full Stack Developer', package: '₹16 LPA', match: 85 },
    { company: 'Oracle', position: 'Cloud Engineer', package: '₹13 LPA', match: 82 }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />
      
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Placement Portal 💼</h1>
          <p className="text-gray-600">Track applications and discover opportunities</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm">{stat.label}</span>
                  <Icon className={`w-5 h-5 text-${stat.color}-600`} />
                </div>
                <div className={`text-3xl font-bold text-${stat.color}-600`}>{stat.value}</div>
                <p className="text-xs text-gray-600 mt-1">{stat.trend}</p>
              </div>
            );
          })}
        </div>

        {/* Application Trend & Upcoming Interviews */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Application Trend */}
          <div className="lg:col-span-2 card">
            <h3 className="text-xl font-bold mb-6">Application Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={applicationTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Upcoming Interviews */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Upcoming Interviews</h3>
            <div className="space-y-3">
              {upcomingInterviews.map((interview, index) => (
                <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold mb-1">{interview.company}</h4>
                  <p className="text-sm text-gray-600 mb-2">{interview.position}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Calendar className="w-3 h-3" />
                    <span>{interview.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600 mt-1">
                    <Clock className="w-3 h-3" />
                    <span>{interview.time} • {interview.mode}</span>
                  </div>
                  <div className="mt-2">
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
                      {interview.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Applications */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-6">Active Applications</h3>
          <div className="grid lg:grid-cols-2 gap-4">
            {activeJobs.map((job, index) => (
              <div key={index} className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{job.logo}</div>
                    <div>
                      <h4 className="font-bold text-lg">{job.company}</h4>
                      <p className="text-gray-600">{job.position}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-green-600">{job.package}</div>
                    <div className="text-xs text-gray-500">{job.type}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Deadline: {job.deadline}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Match Score:</span>
                    <div className="flex items-center gap-1">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full"
                          style={{ width: `${job.matchScore}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-blue-600">{job.matchScore}%</span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    job.status === 'Interview Scheduled' ? 'bg-purple-100 text-purple-700' :
                    job.status === 'Shortlisted' ? 'bg-green-100 text-green-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {job.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Jobs */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Recommended for You</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {recommendedJobs.map((job, index) => (
              <div key={index} className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-300">
                <h4 className="font-semibold mb-1">{job.company}</h4>
                <p className="text-sm text-gray-600 mb-2">{job.position}</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-green-600">{job.package}</span>
                  <span className="text-xs text-gray-600">{job.match}% match</span>
                </div>
                <button className="btn btn-primary w-full text-sm justify-center">
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
