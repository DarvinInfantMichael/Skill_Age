import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import logo from "../../assets/3.png";
import { AuthContext } from "../../context/AuthContext";

const ROLE_DASHBOARD = {
  student:          "/dashboard/student",
  institutionadmin: "/dashboard/institution-admin",
  faculty:          "/dashboard/faculty",
  placement_officer:"/dashboard/placement-officer",
  recruiter:        "/dashboard/recruiter",
  superadmin:       "/dashboard/super-admin",
};

export default function Navbar({ minimal = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const dashboardPath = user ? (ROLE_DASHBOARD[user.role] || "/dashboard/student") : "/dashboard/student";

  // Styles
  const navBgClass = minimal
    ? "bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm"
    : scrolled
      ? "bg-gray-950/80 backdrop-blur-xl border-b border-white/10 shadow-lg"
      : "bg-transparent";

  const logoTextClass    = minimal ? "text-gray-900" : "text-white";
  const menuButtonClass  = minimal ? "hover:bg-gray-100 text-gray-900" : "hover:bg-white/10 text-white";
  const mobileMenuBorder = minimal ? "border-gray-200" : "border-white/10";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBgClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logo} alt="SkillSage AI Logo" className="w-11 h-11 object-cover rounded-xl" />
            <span className="text-2xl font-bold tracking-tight">
              <span className={logoTextClass}>Skill</span>
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Sage</span>
              <span className={`${minimal ? "text-violet-600" : "text-violet-400"} ml-1 text-2xl font-bold`}>AI</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {!minimal && (
              <>
                <a href="/#features" className="nav-link">Features</a>
                <a href="/#pricing" className="nav-link">Pricing</a>
                <a href="/#resources" className="nav-link">Resources</a>
              </>
            )}

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className={`flex items-center gap-1.5 ${minimal ? "nav-link-light" : "nav-link"} ml-2`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="ml-2 flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/50 hover:scale-105"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={minimal ? "nav-link-light ml-2" : "nav-link ml-2"}>
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="ml-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/50 hover:scale-105"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`md:hidden p-2.5 rounded-xl transition-colors ${menuButtonClass}`}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className={`md:hidden py-6 animate-slideDown border-t ${mobileMenuBorder}`}>
            <div className="flex flex-col gap-2">
              {!minimal && (
                <>
                  <a href="/#features" className="nav-link-mobile">Features</a>
                  <a href="/#pricing" className="nav-link-mobile">Pricing</a>
                  <a href="/#resources" className="nav-link-mobile">Resources</a>
                </>
              )}

              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setIsOpen(false)}
                    className={minimal ? "nav-link-mobile-light" : "nav-link-mobile"}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => { setIsOpen(false); handleLogout(); }}
                    className="mt-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl text-center hover:from-violet-500 hover:to-fuchsia-500 transition-all"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className={minimal ? "nav-link-mobile-light" : "nav-link-mobile"}
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsOpen(false)}
                    className="mt-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl text-center hover:from-violet-500 hover:to-fuchsia-500 transition-all"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
