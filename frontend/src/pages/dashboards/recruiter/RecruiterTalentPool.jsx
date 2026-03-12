import { useState, useEffect, useCallback } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Briefcase,
  Search,
  Settings,
  MessageSquare,
  Award,
  X,
  GraduationCap,
  ChevronRight,
  Mail,
  BookOpen,
  Star,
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
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/recruiter" },
    { icon: Briefcase, label: "My Jobs", path: "/dashboard/recruiter/jobs" },
    { icon: Search, label: "Talent Pool", path: "/dashboard/recruiter/talent" },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/recruiter/assistant",
    },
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

  const openProfile = async (studentId) => {
    setSelectedProfile({ _loading: true });
    setProfileLoading(true);
    try {
      const res = await recruiterService.viewTalentProfile(studentId);
      setSelectedProfile(res.data.data || res.data);
    } catch (error) {
      console.error("Failed to load profile:", error);
      setSelectedProfile(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const closeProfile = () => setSelectedProfile(null);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="recruiter" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Talent Pool
          </h1>
          <p className="text-sm text-slate-400">
            Discover top students with public profiles
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-5">
          <form
            onSubmit={handleSearch}
            className="grid md:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="form-label">Skills</label>
              <input
                type="text"
                name="skills"
                value={filters.skills}
                onChange={handleFilterChange}
                placeholder="e.g. React, Python"
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Min CGPA</label>
              <input
                type="number"
                name="minCGPA"
                step="0.1"
                min="0"
                max="10"
                value={filters.minCGPA}
                onChange={handleFilterChange}
                placeholder="e.g. 7.5"
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Department</label>
              <select
                name="department"
                value={filters.department}
                onChange={handleFilterChange}
                className="form-input"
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

        {/* Results List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No students found matching your criteria.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                    Student
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 hidden md:table-cell">
                    Skills
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                    CGPA
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 hidden lg:table-cell">
                    Readiness
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map((profile) => (
                  <tr
                    key={profile._id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => openProfile(profile.student._id)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-100 text-gray-600 rounded-lg text-sm font-semibold flex items-center justify-center flex-shrink-0">
                          {profile.student?.firstName?.[0]}
                          {profile.student?.lastName?.[0]}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-800">
                            {profile.student?.firstName}{" "}
                            {profile.student?.lastName}
                          </div>
                          <div className="text-xs text-slate-400">
                            {profile.student?.department || "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {(profile.skills || []).slice(0, 3).map((skill, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                          >
                            {skill.name}
                          </span>
                        ))}
                        {(profile.skills || []).length > 3 && (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-400 rounded text-xs">
                            +{profile.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-bold text-indigo-600">
                        {profile.overallCGPA?.toFixed(2) ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-20 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{
                              width: `${profile.placementReadiness?.overallScore || 0}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-slate-500">
                          {profile.placementReadiness?.overallScore || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Side Panel */}
      {selectedProfile && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={closeProfile}
          />
          {/* Panel */}
          <div className="fixed right-0 top-0 h-full w-[380px] bg-white shadow-2xl z-50 flex flex-col overflow-hidden">
            {/* Panel Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-slate-800">
                Student Profile
              </h2>
              <button
                onClick={closeProfile}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {profileLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Identity */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gray-100 text-gray-600 rounded-xl text-lg font-bold flex items-center justify-center flex-shrink-0">
                    {selectedProfile.student?.firstName?.[0]}
                    {selectedProfile.student?.lastName?.[0]}
                  </div>
                  <div>
                    <div className="text-base font-semibold text-slate-900">
                      {selectedProfile.student?.firstName}{" "}
                      {selectedProfile.student?.lastName}
                    </div>
                    <div className="text-sm text-slate-400">
                      {selectedProfile.student?.department || "—"}
                    </div>
                    {selectedProfile.student?.email && (
                      <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                        <Mail className="w-3 h-3" />
                        {selectedProfile.student.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-xs text-slate-400">Overall CGPA</div>
                    <div className="text-2xl font-bold text-indigo-600 mt-1">
                      {selectedProfile.overallCGPA?.toFixed(2) ?? "—"}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-xs text-slate-400">
                      Placement Readiness
                    </div>
                    <div className="text-2xl font-bold text-green-600 mt-1">
                      {selectedProfile.placementReadiness?.overallScore || 0}%
                    </div>
                  </div>
                </div>

                {/* Skills */}
                {(selectedProfile.skills || []).length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-slate-800 pb-2 border-b border-gray-100 mb-3 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-indigo-400" />
                      Skills
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProfile.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium"
                        >
                          {skill.name}
                          {skill.level ? (
                            <span className="text-indigo-400 ml-1">
                              · {skill.level}
                            </span>
                          ) : null}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {(selectedProfile.projects || []).length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-slate-800 pb-2 border-b border-gray-100 mb-3 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                      Projects
                    </div>
                    <div className="space-y-2">
                      {selectedProfile.projects.slice(0, 4).map((p, i) => (
                        <div key={i} className="bg-gray-50 rounded-lg p-3">
                          <div className="text-sm font-medium text-slate-800">
                            {p.title}
                          </div>
                          {p.description && (
                            <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                              {p.description}
                            </div>
                          )}
                          {(p.techStack || []).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {p.techStack.map((t, j) => (
                                <span
                                  key={j}
                                  className="text-xs bg-white text-gray-500 border border-gray-200 rounded px-1.5 py-0.5"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Academic */}
                {(selectedProfile.semesters || []).length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-slate-800 pb-2 border-b border-gray-100 mb-3 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                      Academics
                    </div>
                    <div className="space-y-1.5">
                      {selectedProfile.semesters.map((sem, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-slate-600">
                            Semester {sem.semester}
                          </span>
                          <span className="font-semibold text-slate-800">
                            {sem.sgpa?.toFixed(2) ?? "—"} SGPA
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Placement Readiness breakdown */}
                {selectedProfile.placementReadiness?.breakdown && (
                  <div>
                    <div className="text-xs font-semibold text-slate-800 pb-2 border-b border-gray-100 mb-3 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-indigo-400" />
                      Readiness Breakdown
                    </div>
                    <div className="space-y-2">
                      {Object.entries(
                        selectedProfile.placementReadiness.breakdown,
                      ).map(([key, val]) => (
                        <div key={key}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="capitalize text-slate-600">
                              {key.replace(/([A-Z])/g, " $1").trim()}
                            </span>
                            <span className="font-medium text-slate-800">
                              {val}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-400 rounded-full"
                              style={{ width: `${val}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
