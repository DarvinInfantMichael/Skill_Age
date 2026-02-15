import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, Plus, Users, Calendar, BarChart2, Search, Filter,
  MoreVertical, Edit, Trash2, CheckCircle, Clock, XCircle, ArrowRight
} from 'lucide-react';
import { placementDriveService } from '../../../services';
import CreateDriveModal from './CreateDriveModal';

export default function InstitutionPlacementDashboard() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const response = await placementDriveService.getInstitutionDrives();
      setDrives(response.data.data);
    } catch (error) {
      console.error('Failed to fetch drives:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDrives = drives.filter(drive => {
    const matchesSearch = drive.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         drive.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && drive.status === filterStatus;
  });

  const getStats = () => {
    const active = drives.filter(d => d.status === 'Active').length;
    const totalApps = drives.reduce((sum, d) => sum + (d.stats?.totalApplications || 0), 0);
    const selected = drives.reduce((sum, d) => sum + (d.stats?.selected || 0), 0);
    
    return { active, totalApps, selected };
  };

  const stats = getStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Placement Drives</h1>
          <p className="text-gray-600">Manage all placement activities and applications</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create New Drive
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <StatsCard
          icon={Briefcase}
          label="Active Drives"
          value={stats.active}
          color="blue"
        />
        <StatsCard
          icon={Users}
          label="Total Applications"
          value={stats.totalApps}
          color="purple"
        />
        <StatsCard
          icon={CheckCircle}
          label="Students Placed"
          value={stats.selected}
          color="green"
        />
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search drives..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Closed">Closed</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Drives List */}
      <div className="space-y-4">
        {filteredDrives.map(drive => (
          <div key={drive._id} className="card hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-600">
                  {drive.companyName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{drive.companyName}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>{drive.jobTitle}</span>
                    <span>•</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      drive.status === 'Active' ? 'bg-green-100 text-green-700' :
                      drive.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {drive.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Applications</p>
                  <p className="font-bold text-lg">{drive.stats?.totalApplications || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Selected</p>
                  <p className="font-bold text-lg text-green-600">{drive.stats?.selected || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Deadline</p>
                  <p className="font-semibold text-sm">
                    {new Date(drive.applicationDeadline).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/dashboard/placement-officer/drives/${drive._id}`)}
                    className="btn btn-secondary text-sm"
                  >
                    View Details
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredDrives.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No placement drives found matching your criteria
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateDriveModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            fetchDrives();
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

function StatsCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
  };

  return (
    <div className="card">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-gray-600">{label}</p>
        </div>
      </div>
    </div>
  );
}


