import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  User,
  Mail,
  Phone,
  Lock,
  Bell,
  LogOut,
  Save,
} from "lucide-react";

export default function FacultySettings() {
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/faculty" },
    { icon: BookOpen, label: "My Courses", path: "/dashboard/faculty/courses" },
    { icon: Users, label: "Students", path: "/dashboard/faculty/students" },
    {
      icon: FileText,
      label: "Assignments",
      path: "/dashboard/faculty/assignments",
    },
    {
      icon: BarChart,
      label: "Performance",
      path: "/dashboard/faculty/performance",
    },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/faculty/assistant",
    },
    { icon: Settings, label: "Settings", path: "/dashboard/faculty/settings" },
  ];

  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="faculty" menuItems={menuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Settings
          </h1>
          <p className="text-sm text-slate-400">
            Manage your profile and preferences
          </p>
        </div>

        {/* Profile Settings */}
        <div className="card mb-6">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            Profile Information
          </h3>
          <div className="flex items-center gap-6 mb-6">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 text-lg font-semibold">
              DR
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
                  defaultValue="Dr. Robert Johnson"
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
                  defaultValue="robert.johnson@university.edu"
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
                  defaultValue="+91 9876543210"
                />
              </div>
            </div>
            <div>
              <label className="form-label">Department</label>
              <select className="form-input">
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button className="btn btn-primary">
              <Save className="w-5 h-5" />
              Save Changes
            </button>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="card mb-6">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            Notifications
          </h3>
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
          </div>
        </div>

        {/* Danger Zone */}
        <div className="card border-2 border-red-200 bg-red-50">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            Danger Zone
          </h3>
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
