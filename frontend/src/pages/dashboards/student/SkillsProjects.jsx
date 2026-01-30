import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { 
  LayoutDashboard, BookOpen, Award, Briefcase, MessageSquare, Settings, FileText,
  Plus, Code, Palette, Database, Globe, Star, ExternalLink, Github, Trophy
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function SkillsProjects() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Award, label: 'Skills & Projects', path: '/dashboard/student/skills' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Settings, label: 'Settings', path: '/dashboard/student/settings' }
  ];

  const skillCategories = [
    {
      name: 'Programming Languages',
      icon: Code,
      skills: [
        { name: 'Python', level: 90, projects: 12 },
        { name: 'JavaScript', level: 85, projects: 8 },
        { name: 'Java', level: 80, projects: 6 },
        { name: 'C++', level: 75, projects: 4 }
      ]
    },
    {
      name: 'Web Development',
      icon: Globe,
      skills: [
        { name: 'React', level: 88, projects: 7 },
        { name: 'Node.js', level: 82, projects: 5 },
        { name: 'MongoDB', level: 78, projects: 4 },
        { name: 'Express', level: 80, projects: 5 }
      ]
    },
    {
      name: 'Data Science',
      icon: Database,
      skills: [
        { name: 'Machine Learning', level: 85, projects: 6 },
        { name: 'Data Analysis', level: 88, projects: 8 },
        { name: 'TensorFlow', level: 75, projects: 3 },
        { name: 'Pandas', level: 90, projects: 10 }
      ]
    }
  ];

  const projects = [
    {
      title: 'AI-Powered Resume Analyzer',
      description: 'Built an ML model to analyze and score resumes with 92% accuracy',
      tech: ['Python', 'TensorFlow', 'Flask', 'React'],
      status: 'Completed',
      github: 'https://github.com',
      demo: 'https://demo.com',
      achievements: ['Won University Hackathon', 'Featured in Tech Blog'],
      date: 'Dec 2025'
    },
    {
      title: 'E-Commerce Platform',
      description: 'Full-stack e-commerce application with payment integration',
      tech: ['React', 'Node.js', 'MongoDB', 'Stripe'],
      status: 'Completed',
      github: 'https://github.com',
      demo: 'https://demo.com',
      achievements: ['500+ Active Users', 'Published Case Study'],
      date: 'Nov 2025'
    },
    {
      title: 'Blockchain Voting System',
      description: 'Decentralized voting platform ensuring transparency and security',
      tech: ['Solidity', 'Web3.js', 'React', 'Ethereum'],
      status: 'In Progress',
      github: 'https://github.com',
      achievements: ['Research Paper Submitted'],
      date: 'Jan 2026'
    },
    {
      title: 'Real-time Chat Application',
      description: 'WebSocket-based chat app with end-to-end encryption',
      tech: ['Socket.io', 'Node.js', 'React', 'Redis'],
      status: 'Completed',
      github: 'https://github.com',
      demo: 'https://demo.com',
      achievements: ['1000+ Downloads'],
      date: 'Oct 2025'
    }
  ];

  const certifications = [
    { name: 'AWS Certified Developer', issuer: 'Amazon', date: 'Jan 2026', badge: '🏆' },
    { name: 'Google Cloud Professional', issuer: 'Google', date: 'Dec 2025', badge: '☁️' },
    { name: 'MongoDB Certified Developer', issuer: 'MongoDB', date: 'Nov 2025', badge: '🍃' },
    { name: 'React Advanced Certification', issuer: 'Meta', date: 'Oct 2025', badge: '⚛️' }
  ];

  const skillRadarData = [
    { subject: 'Programming', A: 85 },
    { subject: 'Web Dev', A: 82 },
    { subject: 'Data Science', A: 80 },
    { subject: 'Cloud', A: 75 },
    { subject: 'DevOps', A: 70 },
    { subject: 'Mobile', A: 65 }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />
      
      <div className="dashboard-content">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Skills & Projects 🚀</h1>
            <p className="text-gray-600">Showcase your technical expertise and achievements</p>
          </div>
          <button className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Add New Project
          </button>
        </div>

        {/* Skills Overview */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 card">
            <h3 className="text-xl font-bold mb-6">Skills by Category</h3>
            <div className="space-y-6">
              {skillCategories.map((category, catIndex) => {
                const Icon = category.icon;
                return (
                  <div key={catIndex}>
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-5 h-5 text-blue-600" />
                      <h4 className="font-semibold text-lg">{category.name}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {category.skills.map((skill, skillIndex) => (
                        <div key={skillIndex} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{skill.name}</span>
                            <span className="text-sm text-gray-600">{skill.projects} projects</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${skill.level}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-semibold text-blue-600">{skill.level}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skill Radar */}
          <div className="card">
            <h3 className="text-xl font-bold mb-4">Skill Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={skillRadarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" stroke="#888" />
                <PolarRadiusAxis domain={[0, 100]} stroke="#888" />
                <Radar name="Score" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">78%</div>
                <p className="text-sm text-gray-600 mt-1">Average Skill Level</p>
              </div>
            </div>
          </div>
        </div>

        {/* Projects */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-6">Featured Projects</h3>
          <div className="grid lg:grid-cols-2 gap-6">
            {projects.map((project, index) => (
              <div key={index} className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-100 hover:shadow-lg transition-all duration-300">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="text-lg font-bold">{project.title}</h4>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    project.status === 'Completed' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-4">{project.description}</p>
                
                {/* Tech Stack */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tech.map((tech, techIndex) => (
                    <span key={techIndex} className="px-3 py-1 bg-white text-blue-600 rounded-full text-xs font-medium border border-blue-200">
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Achievements */}
                {project.achievements && (
                  <div className="mb-4 space-y-1">
                    {project.achievements.map((achievement, achIndex) => (
                      <div key={achIndex} className="flex items-center gap-2 text-sm">
                        <Trophy className="w-4 h-4 text-yellow-600" />
                        <span className="text-gray-700">{achievement}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Links */}
                <div className="flex items-center gap-3 pt-4 border-t border-blue-200">
                  {project.github && (
                    <a href={project.github} className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 transition-colors">
                      <Github className="w-4 h-4" />
                      <span>Code</span>
                    </a>
                  )}
                  {project.demo && (
                    <a href={project.demo} className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                      <span>Live Demo</span>
                    </a>
                  )}
                  <span className="ml-auto text-xs text-gray-500">{project.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Certifications & Achievements</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {certifications.map((cert, index) => (
              <div key={index} className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-200 hover:shadow-md transition-all duration-300">
                <div className="text-4xl mb-3">{cert.badge}</div>
                <h4 className="font-semibold mb-1">{cert.name}</h4>
                <p className="text-sm text-gray-600">{cert.issuer}</p>
                <p className="text-xs text-gray-500 mt-2">{cert.date}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
