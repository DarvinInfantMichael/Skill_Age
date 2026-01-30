import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { 
  LayoutDashboard, BookOpen, Award, Briefcase, MessageSquare, Settings, FileText,
  Download, Upload, Star, CheckCircle, AlertCircle, TrendingUp, Eye
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function Resume() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Award, label: 'Skills & Projects', path: '/dashboard/student/skills' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Settings, label: 'Settings', path: '/dashboard/student/settings' }
  ];

  const resumeScore = {
    overall: 87,
    sections: [
      { name: 'Contact Info', score: 100, status: 'complete' },
      { name: 'Summary', score: 85, status: 'good' },
      { name: 'Experience', score: 90, status: 'complete' },
      { name: 'Education', score: 95, status: 'complete' },
      { name: 'Skills', score: 80, status: 'good' },
      { name: 'Projects', score: 75, status: 'needs-work' },
      { name: 'Certifications', score: 90, status: 'complete' }
    ]
  };

  const atsCompatibility = [
    { name: 'Compatible', value: 87, color: '#10b981' },
    { name: 'Needs Work', value: 13, color: '#ef4444' }
  ];

  const suggestions = [
    { 
      type: 'critical',
      title: 'Add Action Verbs',
      description: 'Use strong action verbs like "Developed", "Implemented", "Optimized" in your experience section.',
      impact: 'High'
    },
    {
      type: 'warning',
      title: 'Quantify Achievements',
      description: 'Add metrics and numbers to your accomplishments (e.g., "Improved performance by 40%").',
      impact: 'High'
    },
    {
      type: 'info',
      title: 'Add More Projects',
      description: 'Include 2-3 more relevant projects to strengthen your portfolio.',
      impact: 'Medium'
    }
  ];

  const templates = [
    { name: 'Modern Professional', preview: '📄', popular: true },
    { name: 'Tech Minimalist', preview: '📋', popular: true },
    { name: 'Creative Designer', preview: '🎨', popular: false },
    { name: 'Academic Research', preview: '📚', popular: false }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />
      
      <div className="dashboard-content">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Resume Builder 📝</h1>
            <p className="text-gray-600">AI-powered resume analysis and optimization</p>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-secondary">
              <Upload className="w-5 h-5" />
              Upload Resume
            </button>
            <button className="btn btn-primary">
              <Download className="w-5 h-5" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Resume Score Card */}
        <div className="card mb-8 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Resume Score</h3>
              <p className="text-gray-600">Based on industry standards and ATS compatibility</p>
            </div>
            <div className="text-center">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-xl">
                <div className="text-5xl font-bold text-white">{resumeScore.overall}</div>
              </div>
              <p className="text-sm text-gray-600 mt-2 font-semibold">Excellent</p>
            </div>
          </div>
        </div>

        {/* Section Scores & ATS Compatibility */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Section Scores */}
          <div className="lg:col-span-2 card">
            <h3 className="text-xl font-bold mb-6">Section Analysis</h3>
            <div className="space-y-4">
              {resumeScore.sections.map((section, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{section.name}</span>
                      {section.status === 'complete' && <CheckCircle className="w-5 h-5 text-green-600" />}
                      {section.status === 'needs-work' && <AlertCircle className="w-5 h-5 text-orange-600" />}
                    </div>
                    <span className="text-sm font-bold text-blue-600">{section.score}%</span>
                  </div>
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        section.score >= 90 ? 'bg-green-500' :
                        section.score >= 75 ? 'bg-blue-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${section.score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ATS Compatibility */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">ATS Compatibility</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={atsCompatibility}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {atsCompatibility.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {atsCompatibility.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-semibold">{item.value}%</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800 font-medium">✓ Your resume is ATS-friendly!</p>
            </div>
          </div>
        </div>

        {/* AI Suggestions */}
        <div className="card mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Star className="w-6 h-6 text-yellow-500" />
            <h3 className="text-xl font-bold">AI-Powered Suggestions</h3>
          </div>
          <div className="space-y-4">
            {suggestions.map((suggestion, index) => (
              <div 
                key={index} 
                className={`p-4 rounded-lg border-l-4 ${
                  suggestion.type === 'critical' ? 'bg-red-50 border-red-500' :
                  suggestion.type === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                  'bg-blue-50 border-blue-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{suggestion.title}</h4>
                    <p className="text-sm text-gray-700">{suggestion.description}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    suggestion.impact === 'High' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {suggestion.impact} Impact
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resume Templates */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Choose a Template</h3>
          <div className="grid md:grid-cols-4 gap-4">
            {templates.map((template, index) => (
              <div 
                key={index}
                className="relative p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all duration-300 cursor-pointer group"
              >
                {template.popular && (
                  <div className="absolute top-2 right-2 px-2 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full">
                    Popular
                  </div>
                )}
                <div className="text-6xl mb-4 text-center">{template.preview}</div>
                <h4 className="font-semibold text-center group-hover:text-blue-600 transition-colors">
                  {template.name}
                </h4>
                <button className="btn btn-primary w-full mt-4 text-sm justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-4 h-4" />
                  Preview
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
