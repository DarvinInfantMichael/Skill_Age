import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import { LogOut } from "lucide-react";
import { studentMenuItems } from "../../../constants/studentMenu";

const inputCls =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

function SectionCard({ title, description, children, action }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white mb-5">
      <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-slate-400">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function ToggleRow({ label, description, defaultChecked }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
        <input
          type="checkbox"
          className="sr-only peer"
          defaultChecked={defaultChecked}
        />
        <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-800" />
      </label>
    </div>
  );
}

export default function StudentSettings() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={studentMenuItems} />

      <div className="dashboard-content">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">
            Settings
          </h1>
          <p className="text-sm text-slate-400">
            Manage your profile and preferences
          </p>
        </div>

        {/* Profile Information */}
        <SectionCard
          title="Profile Information"
          description="Update your personal details"
          action={
            <button className="px-3 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-lg hover:bg-black transition-colors">
              Save Changes
            </button>
          }
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 text-sm font-semibold flex-shrink-0">
              {user
                ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`
                : "?"}
            </div>
            <div>
              <button className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg text-slate-600 hover:bg-gray-50 transition-colors">
                Upload Photo
              </button>
              <p className="text-xs text-slate-400 mt-1">
                JPG, PNG or GIF. Max 2 MB
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                className={inputCls}
                defaultValue={
                  user
                    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
                    : ""
                }
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                className={inputCls}
                defaultValue={user?.email || ""}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                className={inputCls}
                defaultValue={user?.phone || ""}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Date of Birth
              </label>
              <input
                type="date"
                className={inputCls}
                defaultValue={user?.dateOfBirth || ""}
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Address
              </label>
              <textarea
                className={inputCls}
                rows="3"
                defaultValue={user?.address || ""}
              />
            </div>
          </div>
        </SectionCard>

        {/* Security */}
        <SectionCard
          title="Security"
          description="Update your password"
          action={
            <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg text-slate-600 hover:bg-gray-50 transition-colors">
              Update Password
            </button>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                className={inputCls}
                placeholder="Enter current password"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  New Password
                </label>
                <input
                  type="password"
                  className={inputCls}
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className={inputCls}
                  placeholder="Confirm new password"
                />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Notifications */}
        <SectionCard
          title="Notifications"
          description="Choose what you want to be notified about"
        >
          <ToggleRow
            label="Email Notifications"
            description="Receive updates via email"
            defaultChecked
          />
          <ToggleRow
            label="Push Notifications"
            description="Get notified about important updates"
            defaultChecked
          />
          <ToggleRow
            label="Placement Updates"
            description="New job postings and interview schedules"
            defaultChecked
          />
        </SectionCard>

        {/* Privacy */}
        <SectionCard
          title="Privacy"
          description="Control your profile visibility"
        >
          <ToggleRow
            label="Profile Visibility"
            description="Make your profile visible to recruiters"
            defaultChecked
          />
        </SectionCard>

        {/* Account / Logout */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="text-sm font-semibold text-slate-800">Account</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Manage your account session
            </p>
          </div>
          <div className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">Sign Out</p>
              <p className="text-xs text-slate-400 mt-0.5">
                You&apos;ll be signed out of your current session
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
