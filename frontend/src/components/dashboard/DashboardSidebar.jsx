import { useState, useEffect, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, ChevronLeft, ChevronRight } from "lucide-react";
import logo from "../../assets/3.png";
import { AuthContext } from "../../context/AuthContext";

export default function DashboardSidebar({ role, menuItems }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebar-collapsed");
    return saved === "true";
  });

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", isCollapsed);
    document.documentElement.style.setProperty(
      "--sidebar-width",
      isCollapsed ? "5rem" : "16rem",
    );
  }, [isCollapsed]);

  const getRoleName = () => {
    switch (role) {
      case "super-admin":
        return "Super Admin";
      case "institution-admin":
        return "Institution Admin";
      case "faculty":
        return "Faculty";
      case "student":
        return "Student";
      case "placement-officer":
        return "Placement Officer";
      case "recruiter":
        return "Recruiter";
      default:
        return "User";
    }
  };

  const getRoleGradient = () => {
    switch (role) {
      case "super-admin":
        return "from-purple-600 to-pink-600";
      case "institution-admin":
        return "from-blue-600 to-cyan-600";
      case "faculty":
        return "from-green-600 to-teal-600";
      case "student":
        return "from-blue-600 to-purple-600";
      case "placement-officer":
        return "from-indigo-600 to-purple-600";
      case "recruiter":
        return "from-rose-600 to-orange-500";
      default:
        return "from-gray-600 to-gray-800";
    }
  };

  const gradient = getRoleGradient();

  return (
    <div
      className={`sidebar flex flex-col ${isCollapsed ? "items-center" : ""}`}
    >
      {/* Logo & Toggle */}
      <div
        className={`p-6 border-b border-gray-100 relative ${isCollapsed ? "px-2" : ""}`}
      >
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            left: isCollapsed ? "calc(5rem - 12px)" : "calc(16rem - 12px)",
          }}
          className="fixed top-12 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all duration-300 z-50 text-gray-500 hover:text-gray-900"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <Link
          to="/"
          className={`flex items-center gap-3 mb-4 group ${isCollapsed ? "justify-center" : ""}`}
        >
          <img
            src={logo}
            alt="SkillSage AI"
            className="w-10 h-10 object-cover "
          />
          {!isCollapsed && (
            <span
              className={`text-xl font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent truncate`}
            >
              SkillSage AI
            </span>
          )}
        </Link>

        {/* Role Badge - Hidden when collapsed */}
        {!isCollapsed && (
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-white text-xs font-semibold bg-gradient-to-r ${gradient} shadow-sm`}
          >
            {getRoleName()}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav
        className={`flex-1 p-4 space-y-0.5 overflow-y-auto pb-20 ${isCollapsed ? "px-2" : ""}`}
      >
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const strictActive = location.pathname === item.path;

          return (
            <Link
              key={index}
              to={item.path}
              title={isCollapsed ? item.label : ""}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 font-medium text-sm group ${
                isCollapsed ? "justify-center px-0 w-10 mx-auto" : ""
              } ${
                strictActive
                  ? `bg-gradient-to-r ${gradient} text-white shadow-md`
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${strictActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"}`}
              />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
              {!isCollapsed && strictActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white opacity-70" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div
        className={`absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-white ${isCollapsed ? "px-2" : ""}`}
      >
        <button
          onClick={async () => { await logout(); navigate("/login", { replace: true }); }}
          title={isCollapsed ? "Logout" : ""}
          className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 font-medium text-sm ${isCollapsed ? "justify-center px-0 w-10 mx-auto" : ""}`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}
