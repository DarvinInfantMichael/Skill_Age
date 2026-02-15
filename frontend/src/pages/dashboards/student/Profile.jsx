import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, GraduationCap, BookOpen, Code, Briefcase, FolderGit2,
  Trophy, Award, FileText, Target, Linkedin, Github, Globe,
  Mail, Phone, MapPin, TrendingUp, Plus, X, Edit2, Save,
  Calendar, ExternalLink, Trash2, AlertCircle, CheckCircle2,
  BarChart3, PieChart, Map
} from 'lucide-react';
import { profileService } from '../../../services';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editMode, setEditMode] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({});

  const menuItems = [
    { icon: GraduationCap, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Code, label: 'Skills & Projects', path: '/dashboard/student/skills-projects' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: Target, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Map, label: 'Roadmaps', path: '/dashboard/student/roadmaps' },
    { icon: User, label: 'Profile', path: '/dashboard/student/profile', active: true },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'academic', label: 'Academic', icon: GraduationCap },
    { id: 'skills', label: 'Skills & Certifications', icon: Award },
    { id: 'experience', label: 'Projects & Internships', icon: Briefcase },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'preferences', label: 'Career Preferences', icon: Target },
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileService.getMe();
      setProfile(response.data.data);
    } catch (err) {
      setError('Failed to load profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, data = {}) => {
    setModalType(type);
    setFormData(data);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType('');
    setFormData({});
    setError('');
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      setSaving(true);
      setError('');
      
      switch (type) {
        case 'skill':
          await profileService.deleteSkill(id);
          break;
        case 'project':
          await profileService.deleteProject(id);
          break;
        case 'internship':
          await profileService.deleteInternship(id);
          break;
        case 'activity':
          await profileService.deleteActivity(id);
          break;
        case 'hackathon':
          await profileService.deleteHackathon(id);
          break;
        case 'publication':
          await profileService.deletePublication(id);
          break;
        case 'certification':
          await profileService.deleteCertification(id);
          break;
      }
      
      await fetchProfile();
      setSuccess('Item deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete item');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      
      switch (modalType) {
        case 'basic':
          await profileService.updateBasic(formData);
          break;
        case 'semester':
          await profileService.addSemester(formData);
          break;
        case 'skill':
          await profileService.addSkill(formData);
          break;
        case 'project':
          await profileService.addProject(formData);
          break;
        case 'internship':
          await profileService.addInternship(formData);
          break;
        case 'activity':
          await profileService.addActivity(formData);
          break;
        case 'hackathon':
          await profileService.addHackathon(formData);
          break;
        case 'publication':
          await profileService.addPublication(formData);
          break;
        case 'certification':
          await profileService.addCertification(formData);
          break;
        case 'preferences':
          await profileService.updateCareerPreferences(formData);
          break;
      }
      
      await fetchProfile();
      handleCloseModal();
      setSuccess('Profile updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-500';
    if (score >= 60) return 'from-blue-500 to-cyan-500';
    if (score >= 40) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-pink-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SkillSage AI
            </span>
          </Link>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    item.active
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your academic and professional journey</p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Profile Header Card */}
        <div className="card mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {profile?.student?.firstName?.[0]}{profile?.student?.lastName?.[0]}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{profile?.student?.firstName} {profile?.student?.lastName}</h2>
                <p className="text-gray-600">{profile?.student?.email}</p>
                <div className="flex items-center gap-4 mt-2">
                  {profile?.linkedinUrl && (
                    <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
                      <Linkedin className="w-4 h-4" />
                      <span className="text-sm">LinkedIn</span>
                    </a>
                  )}
                  {profile?.githubUrl && (
                    <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-gray-900 flex items-center gap-1">
                      <Github className="w-4 h-4" />
                      <span className="text-sm">GitHub</span>
                    </a>
                  )}
                  {profile?.portfolioUrl && (
                    <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:text-purple-700 flex items-center gap-1">
                      <Globe className="w-4 h-4" />
                      <span className="text-sm">Portfolio</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-3">
              <button
                onClick={() => handleOpenModal('basic', {
                  bio: profile?.bio || '',
                  linkedinUrl: profile?.linkedinUrl || '',
                  githubUrl: profile?.githubUrl || '',
                  portfolioUrl: profile?.portfolioUrl || '',
                  phoneNumber: profile?.phoneNumber || '',
                  alternateEmail: profile?.alternateEmail || ''
                })}
                className="btn btn-secondary"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
              
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border">
                <span className="text-sm font-medium text-gray-700">Public Profile</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={profile?.isPublic || false} 
                    onChange={async () => {
                      const newStatus = !profile.isPublic;
                      // Optimistic update
                      setProfile(prev => ({ ...prev, isPublic: newStatus }));
                      try {
                        await profileService.updateBasic({ isPublic: newStatus });
                        setSuccess(`Profile is now ${newStatus ? 'Public' : 'Private'}`);
                        setTimeout(() => setSuccess(''), 3000);
                      } catch (err) {
                        setProfile(prev => ({ ...prev, isPublic: !newStatus }));
                        setError('Failed to update visibility');
                      }
                    }} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
          {profile?.bio && (
            <p className="mt-4 text-gray-700">{profile.bio}</p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && <OverviewTab profile={profile} getScoreColor={getScoreColor} getScoreBgColor={getScoreBgColor} />}
        {activeTab === 'academic' && <AcademicTab profile={profile} onAdd={() => handleOpenModal('semester')} />}
        {activeTab === 'skills' && <SkillsTab profile={profile} onAdd={handleOpenModal} onDelete={handleDelete} />}
        {activeTab === 'experience' && <ExperienceTab profile={profile} onAdd={handleOpenModal} onDelete={handleDelete} />}
        {activeTab === 'achievements' && <AchievementsTab profile={profile} on Add={handleOpenModal} onDelete={handleDelete} />}
        {activeTab === 'preferences' && <PreferencesTab profile={profile} onAdd={() => handleOpenModal('preferences', profile?.careerPreferences || {})} />}
      </main>

      {/* Modal */}
      {showModal && (
        <Modal
          type={modalType}
          data={formData}
          setData={setFormData}
          onSubmit={handleSubmitForm}
          onClose={handleCloseModal}
          saving={saving}
        />
      )}
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ profile, getScoreColor, getScoreBgColor }) {
  const readiness = profile?.placementReadiness || {};
  const overallScore = readiness.overallScore || 0;

  const categoryData = [
    { name: 'Academic', value: readiness.academicScore || 0, max: 30, color: '#3b82f6' },
    { name: 'Technical', value: readiness.technicalScore || 0, max: 35, color: '#8b5cf6' },
    { name: 'Experience', value: readiness.experienceScore || 0, max: 25, color: '#10b981' },
    { name: 'Extra-curr', value: readiness.extracurricularScore || 0, max: 10, color: '#f59e0b' },
  ];

  const pieData = categoryData.map(cat => ({
    name: cat.name,
    value: cat.value,
    fill: cat.color
  }));

  return (
    <div className="space-y-6">
      {/* Placement Readiness Score */}
      <div className="card">
        <h3 className="text-xl font-bold mb-6">Placement Readiness Score</h3>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Overall Score Gauge */}
          <div className="flex flex-col items-center">
            <div className="relative w-48 h-48">
              <svg className="transform -rotate-90 w-48 h-48">
                <circle cx="96" cy="96" r="80" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={`${(overallScore / 100) * 502.4} 502.4`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>{overallScore}</span>
                <span className="text-gray-600 text-sm">out of 100</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-lg font-semibold">
                {overallScore >= 80 ? 'Excellent!' : overallScore >= 60 ? 'Good Progress' : overallScore >= 40 ? 'Keep Improving' : 'Needs Attention'}
              </p>
              <p className="text-sm text-gray-600">Placement Readiness Level</p>
            </div>
          </div>

          {/* Category Breakdown */}
          <div>
            <h4 className="font-semibold mb-4">Score Breakdown</h4>
            <div className="space-y-3">
              {categoryData.map(cat => (
                <div key={cat.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{cat.name}</span>
                    <span className={getScoreColor((cat.value / cat.max) * 100)}>
                      {cat.value}/{cat.max}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r transition-all duration-500"
                      style={{ 
                        width: `${(cat.value / cat.max) * 100}%`,
                        background: `linear-gradient(to right, ${cat.color}, ${cat.color}dd)`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Pie Chart */}
            <div className="mt-6">
              <ResponsiveContainer width="100%" height={200}>
                <RechartsPie>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
          <StatCard icon={GraduationCap} label="CGPA" value={readiness.breakdown?.cgpa?.toFixed(2) || '-'} color="blue" />
          <StatCard icon={Code} label="Projects" value={readiness.breakdown?.projects || 0} color="purple" />
          <StatCard icon={Briefcase} label="Internships" value={readiness.breakdown?.internships || 0} color="green" />
          <StatCard icon={Trophy} label="Hackathons" value={readiness.breakdown?.hackathons || 0} color="yellow" />
        </div>

        {/* Recommendations */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-semibold mb-3">Recommendations to Improve Score</h4>
          <div className="space-y-2">
            {overallScore < 80 && readiness.academicScore < 25 && (
              <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">Improve Academic Performance</p>
                  <p className="text-sm text-blue-700">Focus on maintaining attendance above 90% and clearing any backlogs</p>
                </div>
              </div>
            )}
            {readiness.breakdown?.projects < 3 && (
              <div className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg">
                <Code className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="font-medium text-purple-900">Build More Projects</p>
                  <p className="text-sm text-purple-700">Add at least 3 quality projects to demonstrate your skills</p>
                </div>
              </div>
            )}
            {readiness.breakdown?.internships < 1 && (
              <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                <Briefcase className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-900">Gain Internship Experience</p>
                  <p className="text-sm text-green-700">Apply for internships to get real-world industry exposure</p>
                </div>
              </div>
            )}
            {readiness.breakdown?.certifications < 3 && (
              <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg">
                <Award className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900">Earn Certifications</p>
                  <p className="text-sm text-yellow-700">Complete relevant online certifications to validate your skills</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors [color]} flex items-center justify-center mb-2`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}

// Academic Tab Component
function AcademicTab({ profile, onAdd }) {
  const semesters = profile?.semesters || [];
  const cgpa = profile?.overallCGPA || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold">Academic Performance</h3>
          <p className="text-gray-600">Track your semester-wise grades and CGPA</p>
        </div>
        <button onClick={onAdd} className="btn btn-primary">
          <Plus className="w-4 h-4" />
          Add Semester
        </button>
      </div>

      {/* CGPA Card */}
      <div className="card bg-gradient-to-br from-blue-500 to-purple-500 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 mb-1">Overall CGPA</p>
            <p className="text-5xl font-bold">{cgpa.toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="text-blue-100">Total Backlogs</p>
            <p className="text-3xl font-bold">{profile?.totalBacklogs || 0}</p>
          </div>
        </div>
      </div>

      {/* Semester Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {semesters.sort((a, b) => a.semester - b.semester).map(sem => (
          <div key={sem._id} className="card">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold text-lg">Semester {sem.semester}</h4>
                <p className="text-sm text-gray-600">{sem.subjects?.length || 0} subjects</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{sem.sgpa?.toFixed(2) || '-'}</p>
                <p className="text-xs text-gray-600">SGPA</p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Attendance</span>
                <span className="font-semibold">{sem.attendance || 0}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Backlogs</span>
                <span className={`font-semibold ${sem.backlogs > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {sem.backlogs || 0}
                </span>
              </div>
            </div>

            {sem.subjects && sem.subjects.length > 0 && (
              <div className="border-t pt-3">
                <p className="text-xs uppercase text-gray-500 font-semibold mb-2">Subjects</p>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {sem.subjects.map((subj, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-700">{subj.name}</span>
                      <span className="font-medium">{subj.grade}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {semesters.length === 0 && (
        <div className="card text-center py-12">
          <GraduationCap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No semester data added yet</p>
          <button onClick={onAdd} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Your First Semester
          </button>
        </div>
      )}
    </div>
  );
}

// Skills Tab Component
function SkillsTab({ profile, onAdd, onDelete }) {
  const skills = profile?.skills || [];
  const certifications = profile?.certifications || [];

  const skillCategories = ['Programming', 'Framework', 'Database', 'Tool', 'Other'];
  const groupedSkills = skillCategories.reduce((acc, cat) => {
    acc[cat] = skills.filter(s => s.category === cat);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Skills Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Technical Skills</h3>
          <button onClick={() => onAdd('skill')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Skill
          </button>
        </div>

        {Object.entries(groupedSkills).map(([category, catSkills]) => (
          catSkills.length > 0 && (
            <div key={category} className="mb-4">
              <p className="text-sm uppercase text-gray-600 font-semibold mb-2">{category}</p>
              <div className="flex flex-wrap gap-2">
                {catSkills.map(skill => (
                  <div key={skill._id} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg group hover:border-red-300 transition-colors">
                    <span className="text-sm font-medium">{skill.name}</span>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`w-1.5 h-1.5 rounded-full mx-0.5 ${i < skill.proficiency ? 'bg-blue-600' : 'bg-gray-300'}`} />
                      ))}
                    </div>
                    <button onClick={() => onDelete('skill', skill._id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        ))}

        {skills.length === 0 && (
          <div className="card text-center py-8">
            <Code className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No skills added yet</p>
          </div>
        )}
      </div>

      {/* Certifications Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Certifications</h3>
          <button onClick={() => onAdd('certification')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Certification
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {certifications.map(cert => (
            <div key={cert._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold">{cert.name}</h4>
                  <p className="text-sm text-gray-600">{cert.issuingOrganization}</p>
                </div>
                <button onClick={() => onDelete('certification', cert._id)} className="text-red-600 hover:text-red-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                {cert.issuedDate && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Issued: {new Date(cert.issuedDate).toLocaleDateString()}
                  </div>
                )}
                {cert.credentialUrl && (
                  <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:text-blue-700">
                    <ExternalLink className="w-3 h-3" />
                    View Credential
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {certifications.length === 0 && (
          <div className="card text-center py-8">
            <Award className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No certifications added yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Experience Tab Component
function ExperienceTab({ profile, onAdd, onDelete }) {
  const projects = profile?.projects || [];
  const internships = profile?.internships || [];

  return (
    <div className="space-y-6">
      {/* Projects Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Projects</h3>
          <button onClick={() => onAdd('project')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Project
          </button>
        </div>

        <div className="space-y-4">
          {projects.map(proj => (
            <div key={proj._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-bold text-lg">{proj.title}</h4>
                  {proj.role && <p className="text-sm text-gray-600">{proj.role}</p>}
                </div>
                <button onClick={() => onDelete('project', proj._id)} className="text-red-600 hover:text-red-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              {proj.description && <p className="text-gray-700 mb-3">{proj.description}</p>}
              
              {proj.techStack && proj.techStack.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {proj.techStack.map((tech, idx) => (
                    <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">{tech}</span>
                  ))}
                </div>
              )}
              
              <div className="flex gap-3 text-sm">
                {proj.githubLink && (
                  <a href={proj.githubLink} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-gray-900 flex items-center gap-1">
                    <Github className="w-4 h-4" />
                    Code
                  </a>
                )}
                {proj.liveLink && (
                  <a href={proj.liveLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
                    <ExternalLink className="w-4 h-4" />
                    Live Demo
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="card text-center py-8">
            <FolderGit2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No projects added yet</p>
          </div>
        )}
      </div>

      {/* Internships Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Internships</h3>
          <button onClick={() => onAdd('internship')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Internship
          </button>
        </div>

        <div className="space-y-4">
          {internships.map(intern => (
            <div key={intern._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-bold text-lg">{intern.role}</h4>
                  <p className="text-gray-700">{intern.company}</p>
                  <p className="text-sm text-gray-600">
                    {intern.duration} • {intern.mode} • {intern.location}
                  </p>
                </div>
                <button onClick={() => onDelete('internship', intern._id)} className="text-red-600 hover:text-red-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              {intern.description && <p className="text-gray-700 mb-3">{intern.description}</p>}
              
              {intern.techStack && intern.techStack.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {intern.techStack.map((tech, idx) => (
                    <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">{tech}</span>
                  ))}
                </div>
              )}
              
              {intern.certificateLink && (
                <a href={intern.certificateLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  View Certificate
                </a>
              )}
            </div>
          ))}
        </div>

        {internships.length === 0 && (
          <div className="card text-center py-8">
            <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No internships added yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Achievements Tab Component
function AchievementsTab({ profile, onAdd, onDelete }) {
  const hackathons = profile?.hackathons || [];
  const publications = profile?.publications || [];
  const activities = profile?.activities || [];

  return (
    <div className="space-y-6">
      {/* Hackathons */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Hackathons & Competitions</h3>
          <button onClick={() => onAdd('hackathon')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Hackathon
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {hackathons.map(hack => (
            <div key={hack._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-bold">{hack.name}</h4>
                  {hack.organizer && <p className="text-sm text-gray-600">{hack.organizer}</p>}
                </div>
                <button onClick={() => onDelete('hackathon', hack._id)} className="text-red-600 hover:text-red-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {hack.achievement && (
                <p className="text-sm font-medium text-yellow-600 mb-2">🏆 {hack.achievement}</p>
              )}
              {hack.techStack && hack.techStack.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {hack.techStack.map((tech, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">{tech}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {hackathons.length === 0 && (
          <div className="card text-center py-8">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No hackathons added yet</p>
          </div>
        )}
      </div>

      {/* Publications */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Research Publications</h3>
          <button onClick={() => onAdd('publication')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Publication
          </button>
        </div>

        <div className="space-y-4">
          {publications.map(pub => (
            <div key={pub._id} className="card">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold">{pub.title}</h4>
                  <p className="text-sm text-gray-600">
                    {pub.publicationType} • {pub.journal || pub.conference}
                  </p>
                </div>
                <button onClick={() => onDelete('publication', pub._id)} className="text-red-600 hover:text-red-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {pub.publicationLink && (
                <a href={pub.publicationLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                  <ExternalLink className="w-4 h-4" />
                  View Publication
                </a>
              )}
            </div>
          ))}
        </div>

        {publications.length === 0 && (
          <div className="card text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No publications added yet</p>
          </div>
        )}
      </div>

      {/* Activities */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Extra-Curricular Activities</h3>
          <button onClick={() => onAdd('activity')} className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Activity
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {activities.map(act => (
            <div key={act._id} className="card">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{act.name}</h4>
                  <p className="text-xs text-gray-600">{act.category}</p>
                </div>
                <button onClick={() => onDelete('activity', act._id)} className="text-red-600 hover:text-red-700">
                  <X className="w-3 h-3" />
                </button>
              </div>
              {act.achievement && <p className="text-xs text-green-700">{act.achievement}</p>}
            </div>
          ))}
        </div>

        {activities.length === 0 && (
          <div className="card text-center py-8">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No activities added yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Preferences Tab Component
function PreferencesTab({ profile, onAdd }) {
  const prefs = profile?.careerPreferences || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Career Preferences</h3>
        <button onClick={onAdd} className="btn btn-primary">
          <Edit2 className="w-4 h-4" />
          Update Preferences
        </button>
      </div>

      <div className="card">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">Target Roles</p>
            {prefs.targetRoles && prefs.targetRoles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {prefs.targetRoles.map((role, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">{role}</span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Not specified</p>
            )}
          </div>

          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">Preferred Locations</p>
            {prefs.preferredLocations && prefs.preferredLocations.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {prefs.preferredLocations.map((loc, idx) => (
                  <span key={idx} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {loc}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Not specified</p>
            )}
          </div>

          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">Expected Salary</p>
            <p className="text-gray-700">{prefs.expectedSalary || 'Not specified'}</p>
          </div>

          <div>
            <p className="text-sm uppercase text-gray-600 font-semibold mb-2">Willing to Relocate</p>
            <p className="text-gray-700">{prefs.willingToRelocate ? 'Yes' : 'No'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Modal Component (Simplified - you'll need to expand this for each form type)
function Modal({ type, data, setData, onSubmit, onClose, saving }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">
              {type === 'basic' && 'Edit Basic Info'}
              {type === 'semester' && 'Add Semester'}
              {type === 'skill' && 'Add Skill'}
              {type === 'project' && 'Add Project'}
              {type === 'internship' && 'Add Internship'}
              {type === 'activity' && 'Add Activity'}
              {type === 'hackathon' && 'Add Hackathon'}
              {type === 'publication' && 'Add Publication'}
              {type === 'certification' && 'Add Certification'}
              {type === 'preferences' && 'Update Career Preferences'}
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* You'll need to create specific forms for each type */}
            {/* This is a simplified placeholder */}
            <p className="text-gray-600">Form for {type} will be implemented here</p>

            <div className="flex gap-3 pt-4">
              <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={onClose} disabled={saving} className="btn btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
