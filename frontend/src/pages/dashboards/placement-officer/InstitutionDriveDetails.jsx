import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Building2, Users, Star, ArrowLeft, CheckCircle, XCircle,
  Clock, Filter, Download, MoreHorizontal, Eye, Briefcase
} from 'lucide-react';
import { placementDriveService } from '../../../services';

export default function InstitutionDriveDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [drive, setDrive] = useState(null);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('applications');
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [cgpaFilter, setCgpaFilter] = useState('');
  
  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [driveRes, appsRes] = await Promise.all([
        placementDriveService.getDriveDetails(id),
        placementDriveService.getDriveApplications(id)
      ]);
      setDrive(driveRes.data.data.drive);
      setApplications(appsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId, newStatus) => {
    try {
      await placementDriveService.updateApplicationStatus(appId, { status: newStatus });
      // Update local state
      setApplications(prev => prev.map(app => 
        app._id === appId ? { ...app, status: newStatus } : app
      ));
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const filteredApplications = applications.filter(app => {
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    if (cgpaFilter && app.profileSnapshot.academic.cgpa < parseFloat(cgpaFilter)) return false;
    return true;
  });

  const getStatusBadge = (status) => {
    const configs = {
      'Applied': { color: 'blue', icon: Clock, bg: 'bg-blue-100', text: 'text-blue-700' },
      'Under Review': { color: 'yellow', icon: Clock, bg: 'bg-yellow-100', text: 'text-yellow-700' },
      'Shortlisted': { color: 'purple', icon: CheckCircle, bg: 'bg-purple-100', text: 'text-purple-700' },
      'Selected': { color: 'green', icon: CheckCircle, bg: 'bg-green-100', text: 'text-green-700' },
      'Rejected': { color: 'red', icon: XCircle, bg: 'bg-red-100', text: 'text-red-700' },
      'Withdrawn': { color: 'gray', icon: XCircle, bg: 'bg-gray-100', text: 'text-gray-700' }
    };
    const config = configs[status] || configs['Applied'];
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="w-3 h-3" />
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!drive) return <div>Drive not found</div>;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/dashboard/placement-officer/drives')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Drives
        </button>
        
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center text-2xl font-bold text-gray-600">
              {drive.companyName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{drive.companyName}</h1>
              <div className="flex items-center gap-3 text-gray-600 mt-1">
                <span>{drive.jobTitle}</span>
                <span>•</span>
                <span>{drive.jobType}</span>
                <span>•</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  drive.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {drive.status}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <StatsBox label="Applications" value={applications.length} />
            <StatsBox label="Shortlisted" value={applications.filter(a => a.status === 'Shortlisted').length} />
            <StatsBox label="Selected" value={applications.filter(a => a.status === 'Selected').length} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b mb-6">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('applications')}
            className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
              activeTab === 'applications' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Applications
            {activeTab === 'applications' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
              activeTab === 'details' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Drive Details
            {activeTab === 'details' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'applications' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex gap-4 p-4 bg-gray-50 rounded-lg border">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filters:</span>
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 border rounded text-sm bg-white"
            >
              <option value="all">All Status</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>

            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min CGPA"
                value={cgpaFilter}
                onChange={(e) => setCgpaFilter(e.target.value)}
                className="px-3 py-1.5 border rounded text-sm w-24"
              />
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-white border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 font-medium border-b">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">CGPA</th>
                  <th className="px-6 py-4">Skills</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Performance</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredApplications.map(app => (
                  <tr key={app._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {app.profileSnapshot.personalInfo.firstName} {app.profileSnapshot.personalInfo.lastName}
                      </div>
                      <div className="text-gray-500 text-xs">{app.profileSnapshot.personalInfo.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${
                        app.profileSnapshot.academic.cgpa >= 8.5 ? 'text-green-600' : 
                        app.profileSnapshot.academic.cgpa >= 7.5 ? 'text-blue-600' : 'text-gray-600'
                      }`}>
                        {app.profileSnapshot.academic.cgpa.toFixed(2)}
                      </span>
                      {app.profileSnapshot.academic.backlogs > 0 && (
                        <span className="ml-2 text-xs text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                          {app.profileSnapshot.academic.backlogs} Backlogs
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {app.profileSnapshot.skills.slice(0, 3).map((skill, i) => (
                           <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                            {skill.name}
                          </span>
                        ))}
                        {app.profileSnapshot.skills.length > 3 && (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
                            +{app.profileSnapshot.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(app.status)}
                    </td>
                     <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <div className="flex-1 w-20 bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ width: `${app.profileSnapshot.placementReadiness?.overallScore || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-600 w-6">
                          {app.profileSnapshot.placementReadiness?.overallScore || 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {app.status === 'Applied' && (
                          <>
                            <button
                              onClick={() => updateStatus(app._id, 'Shortlisted')}
                              className="text-xs px-2 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded border border-purple-200"
                            >
                              Shortlist
                            </button>
                            <button
                              onClick={() => updateStatus(app._id, 'Rejected')}
                              className="text-xs px-2 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded border border-red-200"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {app.status === 'Shortlisted' && (
                          <button
                            onClick={() => updateStatus(app._id, 'Selected')}
                            className="text-xs px-2 py-1 bg-green-50 text-green-700 hover:bg-green-100 rounded border border-green-200"
                          >
                            Select
                          </button>
                        )}
                        <button className="text-gray-400 hover:text-gray-600">
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {filteredApplications.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No applications found matching filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {activeTab === 'details' && (
        <div className="bg-white p-6 rounded-lg border max-w-3xl">
          <h3 className="text-lg font-bold mb-4">Job Description</h3>
          <p className="text-gray-700 whitespace-pre-line mb-6">{drive.jobDescription}</p>
          
           <h3 className="text-lg font-bold mb-4">Eligibility</h3>
           <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Min CGPA</p>
                <p className="font-bold">{drive.eligibilityCriteria.minCGPA}</p>
              </div>
               <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Max Backlogs</p>
                <p className="font-bold">{drive.eligibilityCriteria.maxBacklogs}</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

function StatsBox({ label, value }) {
  return (
    <div className="bg-white px-4 py-2 border rounded-lg text-center min-w-[100px]">
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</div>
    </div>
  );
}
