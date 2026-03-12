import { useState, useEffect } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  Users as UsersIcon,
  Building2,
  CreditCard,
  BarChart,
  Settings,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  User,
  Mail,
  Phone,
  AlertCircle,
  Shield,
  BookOpen,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import { userService, institutionService } from "../../../services";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "student",
    institution: "",
    phone: "",
    status: "active",
    // Role-specific fields
    studentId: "",
    employeeId: "",
    department: "",
    course: "",
    semester: "",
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
    { icon: UsersIcon, label: "Users", path: "/dashboard/super-admin/users" },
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

  const roleIcons = {
    superadmin: Shield,
    institutionadmin: Briefcase,
    faculty: BookOpen,
    student: GraduationCap,
  };

  const roleColors = {
    superadmin: "bg-red-100 text-red-700",
    institutionadmin: "bg-orange-100 text-orange-700",
    faculty: "bg-purple-100 text-purple-700",
    student: "bg-blue-100 text-blue-700",
  };

  useEffect(() => {
    fetchUsers();
    fetchInstitutions();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAll();
      setUsers(response.data.data || []);
    } catch (err) {
      setError("Failed to fetch users");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInstitutions = async () => {
    try {
      const response = await institutionService.getAll();
      setInstitutions(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch institutions:", err);
    }
  };

  const handleCreate = () => {
    setSelectedUser(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: "student",
      institution: "",
      phone: "",
      status: "active",
      studentId: "",
      employeeId: "",
      department: "",
      course: "",
      semester: "",
    });
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: "", // Don't populate password for edit
      role: user.role,
      institution: user.institution?._id || "",
      phone: user.phone || "",
      status: user.status,
      studentId: user.studentId || "",
      employeeId: user.employeeId || "",
      department: user.department || "",
      course: user.course || "",
      semester: user.semester || "",
    });
    setShowModal(true);
  };

  const handleDelete = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const submitData = { ...formData };

      // Remove password if editing and password is empty
      if (selectedUser && !submitData.password) {
        delete submitData.password;
      }

      // Remove role-specific fields that don't apply
      if (formData.role === "student") {
        delete submitData.employeeId;
      } else {
        delete submitData.studentId;
        delete submitData.course;
        delete submitData.semester;
      }

      if (selectedUser) {
        // Update
        await userService.update(selectedUser._id, submitData);
        setSuccess("User updated successfully!");
      } else {
        // Create
        await userService.create(submitData);
        setSuccess("User created successfully!");
      }

      setShowModal(false);
      fetchUsers();

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const confirmDelete = async () => {
    try {
      await userService.delete(selectedUser._id);
      setSuccess("User deleted successfully!");
      setShowDeleteModal(false);
      fetchUsers();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    const matchesStatus =
      filterStatus === "all" || user.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleIcon = (role) => {
    const Icon = roleIcons[role] || User;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="super-admin" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">User Management</h1>
          <p className="text-gray-600">
            Create and manage users across all institutions
          </p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <p className="text-green-800">{success}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Students</p>
                <p className="text-2xl font-bold">
                  {users.filter((u) => u.role === "student").length}
                </p>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Faculty</p>
                <p className="text-2xl font-bold">
                  {users.filter((u) => u.role === "faculty").length}
                </p>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Admins</p>
                <p className="text-2xl font-bold">
                  {users.filter((u) => u.role === "institutionadmin").length}
                </p>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="flex-1 flex gap-4 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  className="form-input pl-10 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Role Filter */}
              <select
                className="form-input w-auto"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="faculty">Faculty</option>
                <option value="institutionadmin">Admins</option>
                <option value="superadmin">Super Admins</option>
              </select>

              {/* Status Filter */}
              <select
                className="form-input w-auto"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Create Button */}
            <button onClick={handleCreate} className="btn btn-primary">
              <Plus className="w-5 h-5" />
              Add User
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="card">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      User
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Role
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Institution
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Contact
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Department
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {user.firstName[0]}
                            {user.lastName[0]}
                          </div>
                          <div>
                            <div className="font-medium">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 w-fit ${roleColors[user.role]}`}
                        >
                          {getRoleIcon(user.role)}
                          {user.role === "institutionadmin"
                            ? "Admin"
                            : user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {user.institution ? (
                          <div>
                            <div className="font-medium text-sm">
                              {user.institution.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {user.institution.code}
                            </div>
                          </div>
                        ) : user.role === "student" ? (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            Individual account
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">{user.phone || "-"}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">{user.department || "-"}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            user.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(user)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold">
                  {selectedUser ? "Edit User" : "Create User"}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Basic Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">First Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.firstName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            firstName: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Last Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.lastName}
                        onChange={(e) =>
                          setFormData({ ...formData, lastName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-input"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">
                        Password {!selectedUser && "*"}
                        {selectedUser && (
                          <span className="text-sm text-gray-500">
                            (leave blank to keep current)
                          </span>
                        )}
                      </label>
                      <input
                        type="password"
                        className="form-input"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        required={!selectedUser}
                      />
                    </div>
                    <div>
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        className="form-input"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Role & Institution */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Role & Institution
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Role *</label>
                      <select
                        className="form-input"
                        value={formData.role}
                        onChange={(e) =>
                          setFormData({ ...formData, role: e.target.value })
                        }
                        required
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="institutionadmin">
                          Institution Admin
                        </option>
                        <option value="superadmin">Super Admin</option>
                      </select>
                    </div>
                    {formData.role !== "superadmin" && (
                      <div>
                        <label className="form-label">Institution *</label>
                        <select
                          className="form-input"
                          value={formData.institution}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              institution: e.target.value,
                            })
                          }
                          required
                        >
                          <option value="">Select Institution</option>
                          {institutions.map((inst) => (
                            <option key={inst._id} value={inst._id}>
                              {inst.name} ({inst.code})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div>
                      <label className="form-label">Status</label>
                      <select
                        className="form-input"
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value })
                        }
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Role-Specific Fields */}
                {formData.role !== "superadmin" && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">
                      Additional Details
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {formData.role === "student" ? (
                        <>
                          <div>
                            <label className="form-label">Student ID</label>
                            <input
                              type="text"
                              className="form-input"
                              value={formData.studentId}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  studentId: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="form-label">Course</label>
                            <input
                              type="text"
                              className="form-input"
                              value={formData.course}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  course: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="form-label">Semester</label>
                            <input
                              type="number"
                              className="form-input"
                              value={formData.semester}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  semester: e.target.value,
                                })
                              }
                            />
                          </div>
                        </>
                      ) : (
                        <div>
                          <label className="form-label">Employee ID</label>
                          <input
                            type="text"
                            className="form-input"
                            value={formData.employeeId}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                employeeId: e.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                      <div>
                        <label className="form-label">Department</label>
                        <input
                          type="text"
                          className="form-input"
                          value={formData.department}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              department: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {selectedUser ? "Update User" : "Create User"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Delete User</h3>
                  <p className="text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete{" "}
                <strong>
                  {selectedUser?.firstName} {selectedUser?.lastName}
                </strong>
                ?
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="btn bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
