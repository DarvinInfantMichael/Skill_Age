import { useState, useEffect } from "react";
import Pagination, { paginate } from "../../../components/common/Pagination";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  Plus,
  Code,
  Palette,
  Database,
  Globe,
  Star,
  ExternalLink,
  Github,
  X,
  Trash2,
  Pencil,
  RefreshCw,
  GitFork,
} from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  skillService,
  projectService,
  profileService,
  integrationService,
} from "../../../services";

export default function SkillsProjects() {
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null); // holds skill being edited
  const [editingProject, setEditingProject] = useState(null); // holds project being edited
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [githubProfile, setGithubProfile] = useState(null);
  const [githubRepos, setGithubRepos] = useState([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [repoPage, setRepoPage] = useState(1);
  const [projectPage, setProjectPage] = useState(1);
  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "technical",
    proficiency: 50,
  });
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    technologies: "",
    githubUrl: "",
    liveUrl: "",
    status: "in-progress",
  });

  useEffect(() => {
    fetchData();
    // Initial one-time load for dashboard data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [skillRes, projRes, profileRes] = await Promise.all([
        skillService.getAll().catch(() => ({ data: { data: [] } })),
        projectService.getAll().catch(() => ({ data: { data: [] } })),
        profileService.getMe().catch(() => ({ data: { data: null } })),
      ]);
      setSkills(skillRes.data.data || []);
      setProjects(projRes.data.data || []);

      const profile = profileRes.data?.data;
      const username = profile?.githubUsername || "";
      setGithubUsername(username);
      if (username) {
        await fetchGithubRepos(username, false, false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchGithubRepos = async (
    usernameParam = githubUsername,
    showToast = true,
    persistProfile = true,
  ) => {
    const trimmed = (usernameParam || "").trim();
    if (!trimmed) {
      setError("Enter a GitHub username first.");
      return;
    }

    try {
      setGithubLoading(true);
      setError("");
      const res = await integrationService.getGitHubRepos(trimmed);
      const data = res.data?.data || {};
      setGithubProfile(data.profile || null);
      setGithubRepos(data.repos || []);
      if (persistProfile) {
        await profileService.updateBasic({
          githubUsername: trimmed,
          githubUrl: `https://github.com/${trimmed}`,
        });
      }
      if (showToast) {
        setSuccess("GitHub projects synced!");
        setTimeout(() => setSuccess(""), 2500);
      }
    } catch (err) {
      setGithubProfile(null);
      setGithubRepos([]);
      if (showToast) {
        setError(
          err?.response?.data?.message ||
            "Failed to fetch GitHub repositories.",
        );
      }
    } finally {
      setGithubLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      if (editingSkill) {
        await skillService.update(editingSkill._id, skillForm);
        setSuccess("Skill updated!");
      } else {
        await skillService.create(skillForm);
        setSuccess("Skill added!");
      }
      setShowSkillModal(false);
      setEditingSkill(null);
      setSkillForm({ name: "", category: "technical", proficiency: 50 });
      fetchData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSkill = (skill) => {
    setEditingSkill(skill);
    setSkillForm({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
    });
    setShowSkillModal(true);
  };

  const handleDeleteSkill = async (id) => {
    if (!window.confirm("Delete this skill?")) return;
    try {
      await skillService.delete(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...projectForm,
        technologies:
          typeof projectForm.technologies === "string"
            ? projectForm.technologies
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : projectForm.technologies,
      };
      if (editingProject) {
        await projectService.update(editingProject._id, data);
        setSuccess("Project updated!");
      } else {
        await projectService.create(data);
        setSuccess("Project added!");
      }
      setShowProjectModal(false);
      setEditingProject(null);
      setProjectForm({
        title: "",
        description: "",
        technologies: "",
        githubUrl: "",
        liveUrl: "",
        status: "in-progress",
      });
      fetchData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      description: project.description || "",
      technologies: (project.technologies || []).join(", "),
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
      status: project.status || "in-progress",
    });
    setShowProjectModal(true);
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await projectService.delete(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Group skills by category
  const categories = {
    technical: [],
    language: [],
    framework: [],
    tools: [],
    soft: [],
  };
  skills.forEach((s) => {
    if (categories[s.category]) categories[s.category].push(s);
    else categories.technical.push(s);
  });

  const _categoryIcons = {
    technical: <Code className="w-5 h-5" />,
    language: <Globe className="w-5 h-5" />,
    framework: <Palette className="w-5 h-5" />,
    tools: <Database className="w-5 h-5" />,
    soft: <Star className="w-5 h-5" />,
  };

  const _categoryColors = {
    technical: "blue",
    language: "green",
    framework: "purple",
    tools: "orange",
    soft: "pink",
  };

  // Radar data
  const radarData = Object.entries(categories).map(([cat, items]) => ({
    category: cat.charAt(0).toUpperCase() + cat.slice(1),
    value:
      items.length > 0
        ? Math.round(
            items.reduce((a, b) => a + b.proficiency, 0) / items.length,
          )
        : 0,
  }));

  const { slice: repoSlice, totalPages: repoTotalPages } = paginate(
    githubRepos,
    repoPage,
    6,
  );
  const { slice: projectSlice, totalPages: projectTotalPages } = paginate(
    projects,
    projectPage,
    4,
  );

  // Bar chart data for top skills
  const topSkills = skills
    .slice()
    .sort((a, b) => b.proficiency - a.proficiency)
    .slice(0, 8)
    .map((s) => ({
      skill: s.name.length > 10 ? s.name.substring(0, 10) + "..." : s.name,
      proficiency: s.proficiency,
    }));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Skills &amp; Projects
            </h1>
            <p className="text-sm text-slate-400">
              Track your skills and showcase your projects
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowSkillModal(true)}
              className="btn btn-secondary"
            >
              <Plus className="h-3.5 w-3.5" /> Add Skill
            </button>
            <button
              onClick={() => setShowProjectModal(true)}
              className="btn btn-primary"
            >
              <Plus className="h-3.5 w-3.5" /> Add Project
            </button>
          </div>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800">{success}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent"></div>
            <p className="mt-3 text-sm text-slate-400">Loading skills…</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="card">
                <span className="text-xs text-slate-400">Total Skills</span>
                <div className="text-2xl font-bold text-slate-800 mt-1">
                  {skills.length}
                </div>
              </div>
              <div className="card">
                <span className="text-xs text-slate-400">Projects</span>
                <div className="text-2xl font-bold text-slate-800 mt-1">
                  {projects.length}
                </div>
              </div>
              <div className="card">
                <span className="text-xs text-slate-400">Completed</span>
                <div className="text-2xl font-bold text-slate-800 mt-1">
                  {projects.filter((p) => p.status === "completed").length}
                </div>
              </div>
              <div className="card">
                <span className="text-xs text-slate-400">Avg Proficiency</span>
                <div className="text-2xl font-bold text-slate-800 mt-1">
                  {skills.length > 0
                    ? Math.round(
                        skills.reduce((a, b) => a + b.proficiency, 0) /
                          skills.length,
                      )
                    : 0}
                  %
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Skills Radar
                </h3>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="category" stroke="#888" />
                    <PolarRadiusAxis domain={[0, 100]} stroke="#888" />
                    <Radar
                      name="Proficiency"
                      dataKey="value"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.5}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Top Skills
                </h3>
                {topSkills.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={topSkills} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" domain={[0, 100]} stroke="#888" />
                      <YAxis
                        type="category"
                        dataKey="skill"
                        stroke="#888"
                        width={80}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="proficiency"
                        fill="#10b981"
                        radius={[0, 8, 8, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No skills yet
                  </div>
                )}
              </div>
            </div>

            {/* Skills by Category */}
            <div className="card mb-8">
              <h3 className="text-sm font-semibold text-slate-800 mb-4">
                Skills by Category
              </h3>
              <div className="space-y-6">
                {Object.entries(categories).map(
                  ([cat, items]) =>
                    items.length > 0 && (
                      <div key={cat}>
                        <div className="flex items-center gap-2 mb-3">
                          <Code className="h-4 w-4 text-slate-400" />
                          <h4 className="text-sm font-medium text-slate-700 capitalize">
                            {cat}
                          </h4>
                          <span className="text-xs text-slate-400">
                            ({items.length})
                          </span>
                        </div>
                        <div className="grid md:grid-cols-2 gap-3">
                          {items.map((skill) => (
                            <div
                              key={skill._id}
                              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg group"
                            >
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium text-sm">
                                    {skill.name}
                                  </span>
                                  <span className="text-sm font-semibold">
                                    {skill.proficiency}%
                                  </span>
                                </div>
                                <div className="bg-gray-100 rounded-full h-1.5">
                                  <div
                                    className="bg-indigo-500 h-1.5 rounded-full"
                                    style={{ width: `${skill.proficiency}%` }}
                                  ></div>
                                </div>
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button
                                  onClick={() => handleEditSkill(skill)}
                                  className="p-1 hover:bg-gray-100 rounded text-slate-400 hover:text-slate-600"
                                  title="Edit"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSkill(skill._id)}
                                  className="p-1 hover:bg-red-50 rounded text-slate-400 hover:text-red-500"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ),
                )}
              </div>
            </div>

            {/* Projects */}
            <div className="card mb-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    GitHub Integration
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sync and show all repositories from your GitHub profile
                  </p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <input
                    type="text"
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="GitHub username"
                    className="form-input md:w-64"
                  />
                  <button
                    onClick={() => fetchGithubRepos()}
                    disabled={githubLoading}
                    className="btn btn-primary whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${githubLoading ? "animate-spin" : ""}`}
                    />
                    {githubLoading ? "Syncing" : "Sync GitHub"}
                  </button>
                </div>
              </div>

              {githubProfile && (
                <div className="mb-4 p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3">
                  <img
                    src={githubProfile.avatar}
                    alt={githubProfile.login}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                      {githubProfile.name || githubProfile.login}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      @{githubProfile.login} • {githubProfile.publicRepos} repos
                      • {githubProfile.followers} followers
                    </p>
                  </div>
                  <a
                    href={githubProfile.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-slate-700 hover:text-slate-900 inline-flex items-center gap-1"
                  >
                    View Profile <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {githubRepos.length > 0 ? (
                <>
                  <div className="grid lg:grid-cols-2 gap-4">
                    {repoSlice.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block p-4 border border-gray-200 rounded-xl hover:border-slate-300 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="text-sm font-semibold text-slate-800 truncate">
                            {repo.name}
                          </p>
                          {repo.language && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {repo.language}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 min-h-8">
                          {repo.description || "No description provided"}
                        </p>
                        <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5" /> {repo.stars}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="w-3.5 h-3.5" /> {repo.forks}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                  <Pagination
                    page={repoPage}
                    totalPages={repoTotalPages}
                    onPage={setRepoPage}
                  />
                </>
              ) : (
                <div className="text-center py-8 text-sm text-slate-500 border border-dashed border-gray-200 rounded-lg">
                  No GitHub repositories loaded yet.
                </div>
              )}
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-800">
                  My Projects
                </h3>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                {projectSlice.map((project) => (
                  <div
                    key={project._id}
                    className="p-5 border border-gray-200 rounded-xl hover:border-indigo-200 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-slate-800 mb-1">
                          {project.title}
                        </h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            project.status === "completed"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEditProject(project)}
                          className="p-1 hover:bg-gray-100 rounded text-slate-400 hover:text-slate-600"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project._id)}
                          className="p-1 hover:bg-red-50 rounded text-slate-400 hover:text-red-500"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {(project.technologies || []).map((tech, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 border border-gray-200 bg-gray-50 text-slate-600 rounded text-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
                        >
                          <Github className="w-4 h-4" /> GitHub
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                        >
                          <ExternalLink className="w-4 h-4" /> Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                page={projectPage}
                totalPages={projectTotalPages}
                onPage={setProjectPage}
              />

              {projects.length === 0 && (
                <div className="text-center py-12">
                  <Code className="h-8 w-8 text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">
                    No projects yet. Add your first project!
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Add / Edit Skill Modal */}
        {showSkillModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
              <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">
                  {editingSkill ? "Edit Skill" : "Add Skill"}
                </h2>
                <button
                  onClick={() => {
                    setShowSkillModal(false);
                    setEditingSkill(null);
                    setSkillForm({
                      name: "",
                      category: "technical",
                      proficiency: 50,
                    });
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddSkill} className="p-6 space-y-4">
                <div>
                  <label className="form-label">Skill Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={skillForm.name}
                    onChange={(e) =>
                      setSkillForm({ ...skillForm, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={skillForm.category}
                    onChange={(e) =>
                      setSkillForm({ ...skillForm, category: e.target.value })
                    }
                  >
                    <option value="technical">Technical</option>
                    <option value="language">Language</option>
                    <option value="framework">Framework</option>
                    <option value="tools">Tools</option>
                    <option value="soft">Soft Skill</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">
                    Proficiency: {skillForm.proficiency}%
                  </label>
                  <input
                    type="range"
                    className="w-full"
                    min="0"
                    max="100"
                    value={skillForm.proficiency}
                    onChange={(e) =>
                      setSkillForm({
                        ...skillForm,
                        proficiency: parseInt(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSkillModal(false);
                      setEditingSkill(null);
                      setSkillForm({
                        name: "",
                        category: "technical",
                        proficiency: 50,
                      });
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingSkill ? "Update Skill" : "Add Skill"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add / Edit Project Modal */}
        {showProjectModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
              <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">
                  {editingProject ? "Edit Project" : "Add Project"}
                </h2>
                <button
                  onClick={() => {
                    setShowProjectModal(false);
                    setEditingProject(null);
                    setProjectForm({
                      title: "",
                      description: "",
                      technologies: "",
                      githubUrl: "",
                      liveUrl: "",
                      status: "in-progress",
                    });
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddProject} className="p-6 space-y-4">
                <div>
                  <label className="form-label">Project Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={projectForm.title}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    rows="2"
                    value={projectForm.description}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="form-label">
                    Technologies (comma separated)
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="React, Node.js, MongoDB"
                    value={projectForm.technologies}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        technologies: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">GitHub URL</label>
                    <input
                      type="url"
                      className="form-input"
                      value={projectForm.githubUrl}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          githubUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Live URL</label>
                    <input
                      type="url"
                      className="form-input"
                      value={projectForm.liveUrl}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          liveUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={projectForm.status}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, status: e.target.value })
                    }
                  >
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProjectModal(false);
                      setEditingProject(null);
                      setProjectForm({
                        title: "",
                        description: "",
                        technologies: "",
                        githubUrl: "",
                        liveUrl: "",
                        status: "in-progress",
                      });
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingProject ? "Update Project" : "Add Project"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
