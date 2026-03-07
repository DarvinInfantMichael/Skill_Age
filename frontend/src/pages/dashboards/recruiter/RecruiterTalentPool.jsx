import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Briefcase,
  Search,
  Filter,
  Users,
  Settings,
  GraduationCap,
  Award,
} from "lucide-react";
import { recruiterService } from "../../../services/recruiterService";

export default function RecruiterTalentPool() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    skills: "",
    minCGPA: "",
    department: "",
  });
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/recruiter" },
    { icon: Briefcase, label: "My Jobs", path: "/dashboard/recruiter/jobs" },
    { icon: Search, label: "Talent Pool", path: "/dashboard/recruiter/talent" },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/recruiter/settings",
    },
  ];

  const fetchTalent = useCallback(async () => {
    try {
      setLoading(true);
      const res = await recruiterService.searchTalent(filters);
      setStudents(res.data.data);
    } catch (error) {
      console.error("Failed to fetch talent:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTalent();
  }, [fetchTalent]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTalent();
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Talent Pool</h1>
          <p className="text-gray-600">
            Discover top students with public profiles
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
          <form
            onSubmit={handleSearch}
            className="grid md:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-sm font-medium mb-1">Skills</label>
              <input
                type="text"
                name="skills"
                value={filters.skills}
                onChange={handleFilterChange}
                placeholder="e.g. React, Python"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Min CGPA</label>
              <input
                type="number"
                name="minCGPA"
                step="0.1"
                min="0"
                max="10"
                value={filters.minCGPA}
                onChange={handleFilterChange}
                placeholder="e.g. 7.5"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Department
              </label>
              <select
                name="department"
                value={filters.department}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">All Departments</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="IT">IT</option>
                <option value="MECH">Mechanical</option>
                <option value="CIVIL">Civil</option>
              </select>
            </div>
            <button
              type="submit"
              className="btn btn-primary h-10 flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" /> Search
            </button>
          </form>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="text-center py-12">Loading talent...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((profile) => (
              <div
                key={profile._id}
                className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                      {profile.student?.firstName?.[0]}
                      {profile.student?.lastName?.[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">
                        {profile.student?.firstName} {profile.student?.lastName}
                      </h3>
                      <p className="text-gray-500 text-sm">
                        {profile.student?.department || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-blue-600">
                      {profile.overallCGPA?.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500">CGPA</div>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex flex-wrap gap-2">
                    {(profile.skills || []).slice(0, 4).map((skill, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                      >
                        {skill.name}
                      </span>
                    ))}
                    {(profile.skills || []).length > 4 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
                        +{profile.skills.length - 4}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Award className="w-4 h-4" />
                    <span>
                      Readiness Score:{" "}
                      <span className="font-medium text-green-600">
                        {profile.placementReadiness?.overallScore || 0}%
                      </span>
                    </span>
                  </div>
                </div>

                <button
                  onClick={() =>
                    navigate(
                      `/dashboard/recruiter/talent/${profile.student._id}`,
                    )
                  }
                  className="w-full btn btn-secondary text-sm"
                >
                  View Profile
                </button>
              </div>
            ))}

            {students.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-lg border">
                No students found matching your criteria.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
