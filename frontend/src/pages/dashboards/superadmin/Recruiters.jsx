import { useEffect, useState } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Users,
  Building2,
  CreditCard,
  BarChart,
  Settings,
  Briefcase,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Mail,
  Phone,
  AlertCircle,
} from "lucide-react";
import { userService } from "../../../services";

export default function SuperAdminRecruiters() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecruiter, setSelectedRecruiter] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    status: "active",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard/super-admin",
    },
    {
      icon: Building2,
      label: "Institutions",
      path: "/dashboard/super-admin/institutions",
    },
    { icon: Users, label: "Users", path: "/dashboard/super-admin/users" },
    {
      icon: Briefcase,
      label: "Recruiters",
      path: "/dashboard/super-admin/recruiters",
    },
    {
      icon: CreditCard,
      label: "Subscriptions",
      path: "/dashboard/super-admin/subscriptions",
    },
    {
      icon: BarChart,
      label: "Analytics",
      path: "/dashboard/super-admin/analytics",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/super-admin/settings",
    },
  ];

  useEffect(() => {
    fetchRecruiters();
  }, []);

  const fetchRecruiters = async () => {
    try {
      setLoading(true);
      const response = await userService.getAll({ role: "recruiter" });
      setRecruiters(response.data.data || []);
    } catch (err) {
      setError("Failed to fetch recruiters");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedRecruiter(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phone: "",
      status: "active",
    });
    setShowModal(true);
  };

  const handleEdit = (recruiter) => {
    setSelectedRecruiter(recruiter);
    setFormData({
      firstName: recruiter.firstName || "",
      lastName: recruiter.lastName || "",
      email: recruiter.email || "",
      password: "",
      phone: recruiter.phone || "",
      status: recruiter.status || "active",
    });
    setShowModal(true);
  };

  const handleDelete = (recruiter) => {
    setSelectedRecruiter(recruiter);
    setShowDeleteModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const submitData = {
        ...formData,
        role: "recruiter",
      };

      if (selectedRecruiter) {
        delete submitData.password;
        await userService.update(selectedRecruiter._id, submitData);
        setSuccess("Recruiter updated successfully");
      } else {
        await userService.create(submitData);
        setSuccess("Recruiter created successfully");
      }

      setShowModal(false);
      fetchRecruiters();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const confirmDelete = async () => {
    try {
      await userService.delete(selectedRecruiter._id);
      setSuccess("Recruiter deleted successfully");
      setShowDeleteModal(false);
      fetchRecruiters();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const filteredRecruiters = recruiters.filter((recruiter) => {
    const matchesSearch =
      recruiter.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recruiter.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recruiter.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || recruiter.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="super-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
              Recruiter Management
            </h1>
            <p className="text-sm text-slate-400">
              Create and manage recruiter login accounts
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Recruiter
          </button>
        </div>

        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card">
            <div className="text-xs text-slate-400">Total Recruiters</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {recruiters.length}
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-400">Active</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {recruiters.filter((u) => u.status === "active").length}
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-slate-400">Inactive/Suspended</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">
              {recruiters.filter((u) => u.status !== "active").length}
            </div>
          </div>
        </div>

        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-9"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-input"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">
                  Recruiter
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">
                  Joined
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                  </td>
                </tr>
              ) : filteredRecruiters.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-12 text-sm text-slate-400"
                  >
                    No recruiters found
                  </td>
                </tr>
              ) : (
                filteredRecruiters.map((recruiter) => (
                  <tr key={recruiter._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 text-gray-600 rounded-lg text-sm font-semibold flex items-center justify-center">
                          {recruiter.firstName?.[0]}
                          {recruiter.lastName?.[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {recruiter.firstName} {recruiter.lastName}
                          </p>
                          <p className="text-xs text-slate-400">Recruiter</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {recruiter.email}
                      </p>
                      <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {recruiter.phone || "—"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          recruiter.status === "active"
                            ? "bg-green-100 text-green-700"
                            : recruiter.status === "suspended"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {recruiter.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(recruiter.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(recruiter)}
                          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(recruiter)}
                          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-slate-800">
                {selectedRecruiter ? "Edit Recruiter" : "Add Recruiter"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="form-input"
                />
              </div>

              {!selectedRecruiter && (
                <div>
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="form-input"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {selectedRecruiter ? "Save Changes" : "Create Recruiter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && selectedRecruiter && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-5 shadow-xl">
            <h3 className="text-base font-semibold text-slate-800 mb-2">
              Delete Recruiter
            </h3>
            <p className="text-sm text-slate-500 mb-5">
              Are you sure you want to delete {selectedRecruiter.firstName}{" "}
              {selectedRecruiter.lastName}?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button onClick={confirmDelete} className="btn btn-primary">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
