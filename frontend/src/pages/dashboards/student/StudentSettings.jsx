import { useContext } from "react";
import { AuthContext } from "../../../context/AuthContext";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  FileText,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock,
  Bell,
  Eye,
  LogOut,
  Save,
  Map,
} from "lucide-react";

export default function StudentSettings() {
  const { user } = useContext(AuthContext);
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/student" },
    {
      icon: BookOpen,
      label: "Academics",
      path: "/dashboard/student/academics",
    },
    {
      icon: Award,
      label: "Skills & Projects",
      path: "/dashboard/student/skills",
    },
    { icon: FileText, label: "Resume", path: "/dashboard/student/resume" },
    {
      icon: Briefcase,
      label: "Placements",
      path: "/dashboard/student/placements",
    },
    { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/student/assistant",
    },
    { icon: Settings, label: "Settings", path: "/dashboard/student/settings" },
  ];

  const handleLogout = () => {
    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Settings ⚙️</h1>
          <p className="text-gray-600">Manage your profile and preferences</p>
        </div>

        {/* Profile Settings */}
        <div className="card mb-6">
          <h3 className="text-xl font-bold mb-6">Profile Information</h3>
          <div className="flex items-center gap-6 mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {user
                ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`
                : "?"}
            </div>
            <div>
              <button className="btn btn-secondary text-sm mb-2">
                Upload Photo
              </button>
              <p className="text-xs text-gray-600">
                JPG, PNG or GIF. Max size 2MB
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  className="form-input pl-11"
                  defaultValue={
                    user
                      ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
                      : ""
                  }
                />
              </div>
            </div>

            <div>
              <label className="form-label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  className="form-input pl-11"
                  defaultValue={user?.email || ""}
                />
              </div>
            </div>

            <div>
              <label className="form-label">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  className="form-input pl-11"
                  defaultValue={user?.phone || ""}
                />
              </div>
            </div>

            <div>
              <label className="form-label">Date of Birth</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  className="form-input pl-11"
                  defaultValue={user?.dateOfBirth || ""}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="form-label">Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <textarea
                  className="form-input pl-11"
                  rows="3"
                  defaultValue={user?.address || ""}
                ></textarea>
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button className="btn btn-primary">
              <Save className="w-5 h-5" />
              Save Changes
            </button>
          </div>
        </div>

        {/* Security Settings */}
        <div className="card mb-6">
          <h3 className="text-xl font-bold mb-6">Security</h3>
          <div className="space-y-4">
            <div>
              <label className="form-label">Current Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  className="form-input pl-11"
                  placeholder="Enter current password"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="form-label">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    className="form-input pl-11"
                    placeholder="Enter new password"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    className="form-input pl-11"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button className="btn btn-secondary">Update Password</button>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="card mb-6">
          <h3 className="text-xl font-bold mb-6">Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-blue-600" />
                <div>
                  <h4 className="font-semibold">Email Notifications</h4>
                  <p className="text-sm text-gray-600">
                    Receive updates via email
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-purple-600" />
                <div>
                  <h4 className="font-semibold">Push Notifications</h4>
                  <p className="text-sm text-gray-600">
                    Get notified about important updates
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-green-600" />
                <div>
                  <h4 className="font-semibold">Placement Updates</h4>
                  <p className="text-sm text-gray-600">
                    New job postings and interview schedules
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="card mb-6">
          <h3 className="text-xl font-bold mb-6">Privacy</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-orange-600" />
                <div>
                  <h4 className="font-semibold">Profile Visibility</h4>
                  <p className="text-sm text-gray-600">
                    Make profile visible to recruiters
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  defaultChecked
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="card border-2 border-red-200 bg-red-50">
          <h3 className="text-xl font-bold mb-4 text-red-700">Danger Zone</h3>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold">Logout</h4>
              <p className="text-sm text-gray-600">Sign out of your account</p>
            </div>
            <button
              onClick={handleLogout}
              className="btn bg-red-600 hover:bg-red-700 text-white"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
