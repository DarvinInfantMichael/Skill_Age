import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { 
  LayoutDashboard, Briefcase, Plus, Search, Filter,
  Users, Edit, Trash2, Settings, Eye
} from 'lucide-react';
import { recruiterService } from '../../../services/recruiterService';
import CreateDriveModal from '../placement-officer/CreateDriveModal'; // Reuse generic modal logic, but might need modification

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/recruiter' },
    { icon: Briefcase, label: 'My Jobs', path: '/dashboard/recruiter/jobs' },
    { icon: Search, label: 'Talent Pool', path: '/dashboard/recruiter/talent' },
    { icon: Settings, label: 'Settings', path: '/dashboard/recruiter/settings' }
  ];

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getMyJobs();
      setJobs(res.data.data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (jobData) => {
    try {
      await recruiterService.postJob(jobData);
      setShowCreateModal(false);
      fetchJobs(); // Refresh list
    } catch (error) {
      console.error('Failed to post job:', error);
      alert('Failed to post job');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />
      
      <div className="dashboard-content w-full p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Jobs</h1>
            <p className="text-gray-600">Manage your job postings and applications</p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Post New Job
          </button>
        </div>

        {/* Jobs List */}
        <div className="bg-white rounded-lg shadow border overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-700">Job Title</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Type</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Applicants</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Published</th>
                <th className="px-6 py-4 font-semibold text-gray-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {jobs.map(job => (
                <tr key={job._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{job.jobTitle}</div>
                    <div className="text-xs text-gray-500">{job.companyName}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{job.jobType}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      job.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <span className="text-lg font-bold text-blue-600">{job.applicantCount || 0}</span>
                       <span className="text-xs text-gray-500">applicants</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                         onClick={() => navigate(`/dashboard/recruiter/jobs/${job._id}/applicants`)}
                         className="p-2 text-blue-600 hover:bg-blue-50 rounded" 
                         title="View Applicants"
                      >
                        <Users className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-600 hover:bg-gray-100 rounded" title="Edit">
                        <Edit className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No jobs posted yet. Click "Post New Job" to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto pt-10 pb-10">
            {/* 
               Reusing CreateDriveModal but pointing to handleCreateJob which uses recruiterService. 
               We might need to pass specific props if CreateDriveModal is too tied to 'placementDriveService' internally.
               Looking at CreateDriveModal previously, let's verify if it takes an external onSubmit or uses service directly.
            */}
            <CreateDriveModal 
               onClose={() => setShowCreateModal(false)}
               onSuccess={() => { setShowCreateModal(false); fetchJobs(); }}
               isRecruiter={true} // Flag to adjust UI if needed
            />
        </div>
      )}
    </div>
  );
}
