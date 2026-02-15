import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  User, GraduationCap, BookOpen, Code, Briefcase, FolderGit2,
  Trophy, Award, Target, Linkedin, Github, Globe,
  Mail, Phone, AlertCircle, ArrowLeft
} from 'lucide-react';
import { recruiterService } from '../../../services/recruiterService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function PublicStudentProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.viewTalentProfile(id);
      setProfile(res.data.data);
    } catch (err) {
      setError('Failed to load profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) return <div className="p-8 text-center">Loading profile...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!profile) return <div className="p-8 text-center">Profile not found</div>;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'skills', label: 'Skills', icon: Award },
    { id: 'projects', label: 'Projects', icon: Code },
    { id: 'academic', label: 'Academic', icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <Link to="/dashboard/recruiter/talent" className="flex items-center gap-2 text-gray-600 mb-6 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> Back to Talent Pool
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
             <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
                {profile.student?.firstName?.[0]}{profile.student?.lastName?.[0]}
             </div>
             <div>
               <h1 className="text-3xl font-bold">{profile.student?.firstName} {profile.student?.lastName}</h1>
               <p className="text-gray-600 text-lg">{profile.student?.email}</p>
               <div className="flex gap-4 mt-3">
                 {profile.linkedinUrl && (
                   <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                     <Linkedin className="w-4 h-4" /> LinkedIn
                   </a>
                 )}
                 {profile.githubUrl && (
                   <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="text-gray-700 hover:underline flex items-center gap-1">
                     <Github className="w-4 h-4" /> GitHub
                   </a>
                 )}
                 {profile.portfolioUrl && (
                   <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline flex items-center gap-1">
                     <Globe className="w-4 h-4" /> Portfolio
                   </a>
                 )}
               </div>
             </div>
          </div>
          <div className="text-right">
             <div className="text-sm text-gray-500">Readiness Score</div>
             <div className={`text-4xl font-bold ${getScoreColor(profile.placementReadiness?.overallScore || 0)}`}>
               {profile.placementReadiness?.overallScore || 0}%
             </div>
          </div>
        </div>
        {profile.bio && <p className="mt-6 text-gray-700 max-w-3xl">{profile.bio}</p>}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border p-6 min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-8">
             <div>
               <h3 className="font-bold text-lg mb-4">Summary</h3>
               <div className="space-y-4">
                 <div className="flex justify-between border-b pb-2">
                   <span className="text-gray-600">Department</span>
                   <span className="font-medium">{profile.student?.department || 'N/A'}</span>
                 </div>
                 <div className="flex justify-between border-b pb-2">
                   <span className="text-gray-600">CGPA</span>
                   <span className="font-medium">{profile.overallCGPA?.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between border-b pb-2">
                   <span className="text-gray-600">Total Backlogs</span>
                   <span className="font-medium text-red-500">{profile.totalBacklogs || 0}</span>
                 </div>
               </div>
             </div>
             <div>
                <h3 className="font-bold text-lg mb-4">Top Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {(profile.skills || []).slice(0, 10).map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                      {skill.name}
                    </span>
                  ))}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div>
            <h3 className="font-bold text-lg mb-6">Technical Skills</h3>
            <div className="flex flex-wrap gap-3">
              {(profile.skills || []).map((skill, i) => (
                <div key={i} className="px-4 py-2 bg-gray-50 border rounded-lg flex items-center gap-2">
                  <span className="font-medium">{skill.name}</span>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, idx) => (
                      <div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx < skill.proficiency ? 'bg-blue-600' : 'bg-gray-300'}`} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-6">
            <h3 className="font-bold text-lg mb-4">Projects</h3>
            {(profile.projects || []).map((project, i) => (
               <div key={i} className="border rounded-lg p-4 hover:shadow-sm transition-shadow">
                 <div className="flex justify-between items-start">
                   <h4 className="font-bold text-lg">{project.title}</h4>
                   <div className="flex gap-3 text-sm">
                     {project.githubLink && <a href={project.githubLink} className="text-blue-600 hover:underline">GitHub</a>}
                     {project.liveLink && <a href={project.liveLink} className="text-blue-600 hover:underline">Live</a>}
                   </div>
                 </div>
                 <p className="text-gray-600 mt-2">{project.description}</p>
                 <div className="mt-3 flex flex-wrap gap-2">
                   {(project.techStack || []).map((tech, idx) => (
                     <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                       {tech}
                     </span>
                   ))}
                 </div>
               </div>
            ))}
             {(!profile.projects || profile.projects.length === 0) && <p className="text-gray-500">No projects listed.</p>}
          </div>
        )}

        {activeTab === 'academic' && (
          <div>
             <h3 className="font-bold text-lg mb-4">Academic History</h3>
             <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr className="border-b bg-gray-50">
                     <th className="p-3">Semester</th>
                     <th className="p-3">SGPA</th>
                     <th className="p-3">Attendance</th>
                     <th className="p-3">Backlogs</th>
                   </tr>
                 </thead>
                 <tbody>
                   {(profile.semesters || []).sort((a,b) => a.semester - b.semester).map((sem, i) => (
                     <tr key={i} className="border-b">
                       <td className="p-3 font-medium">Semester {sem.semester}</td>
                       <td className="p-3">{sem.sgpa}</td>
                       <td className="p-3">{sem.attendance}%</td>
                       <td className="p-3 text-red-500">{sem.backlogs}</td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
