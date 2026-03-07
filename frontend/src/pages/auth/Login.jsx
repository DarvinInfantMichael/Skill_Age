import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  BookOpen,
  Users,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import { AuthContext } from "../../context/AuthContext";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Demo credentials for different roles
  const demoCredentials = {
    superadmin: {
      email: "admin@skillsage.com",
      password: "admin123",
      role: "Super Admin",
      icon: Shield,
      color: "from-red-500 to-pink-500",
      dashboard: "/dashboard/super-admin",
    },
    admin: {
      email: "admin@abcu.edu",
      password: "admin123",
      role: "Institution Admin",
      icon: Briefcase,
      color: "from-orange-500 to-red-500",
      dashboard: "/dashboard/institution-admin",
    },
    placement_officer: {
      email: "placement@abcu.edu",
      password: "admin123",
      role: "Placement Officer",
      icon: Briefcase,
      color: "from-blue-600 to-indigo-600",
      dashboard: "/dashboard/placement-officer",
    },
    faculty: {
      email: "sarah.connor@abcu.edu",
      password: "faculty123",
      role: "Faculty",
      icon: BookOpen,
      color: "from-purple-500 to-indigo-500",
      dashboard: "/dashboard/faculty",
    },
    student: {
      email: "student1@abcu.edu",
      password: "student123",
      role: "Student",
      icon: GraduationCap,
      color: "from-blue-500 to-cyan-500",
      dashboard: "/dashboard/student",
    },
    recruiter: {
      email: "david.chen@google.com",
      password: "recruiter123",
      role: "Recruiter",
      icon: Users,
      color: "from-green-500 to-emerald-500",
      dashboard: "/dashboard/recruiter",
    },
  };

  const handleDemoLogin = async (role) => {
    const credentials = demoCredentials[role];
    setFormData({
      email: credentials.email,
      password: credentials.password,
    });
    setError("");
    setLoading(true);

    try {
      const user = await login(credentials.email, credentials.password);

      // Route based on user role from backend
      const roleRoutes = {
        superadmin: "/dashboard/super-admin",
        institutionadmin: "/dashboard/institution-admin",
        faculty: "/dashboard/faculty",
        student: "/dashboard/student",
        recruiter: "/dashboard/recruiter",
        placement_officer: "/dashboard/placement-officer",
      };

      navigate(roleRoutes[user.role] || "/dashboard/student");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(formData.email, formData.password);

      // Route based on user role from backend
      const roleRoutes = {
        superadmin: "/dashboard/super-admin",
        institutionadmin: "/dashboard/institution-admin",
        faculty: "/dashboard/faculty",
        student: "/dashboard/student",
        recruiter: "/dashboard/recruiter",
        placement_officer: "/dashboard/placement-officer",
      };

      navigate(roleRoutes[user.role] || "/dashboard/student");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar minimal />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-5xl flex gap-6">
          {/* Demo Credentials - Left Side */}
          <div className="w-72 flex-shrink-0">
            <div className="card sticky top-24">
              <div className="mb-4">
                <h3 className="text-lg font-bold mb-1">Quick Demo Login</h3>
                <p className="text-xs text-gray-600">
                  Click any role to login instantly
                </p>
              </div>

              <div className="space-y-2">
                {Object.entries(demoCredentials).map(([key, cred]) => {
                  const Icon = cred.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleDemoLogin(key)}
                      className="group relative overflow-hidden rounded-lg p-3 bg-white border-2 border-gray-200 hover:border-transparent transition-all duration-300 hover:shadow-xl hover:scale-105 w-full"
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${cred.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                      ></div>
                      <div className="relative flex items-center gap-2">
                        <div
                          className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cred.color} flex items-center justify-center shadow-md flex-shrink-0`}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-left flex-1">
                          <div className="text-sm font-semibold text-gray-900">
                            {cred.role}
                          </div>
                          <div className="text-xs text-gray-500">
                            Click to login
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-800">
                  <strong>💡 Tip:</strong> Click any role above for instant
                  access!
                </p>
              </div>
            </div>
          </div>

          {/* Login Form - Right Side */}
          <div className="flex-1 max-w-md mx-auto">
            {/* Login Card */}
            <div className="card animate-scaleIn">
              <h1 className="text-2xl font-bold mb-1 text-center">
                Welcome Back
              </h1>
              <p className="text-gray-600 text-center mb-6 text-sm">
                Sign in to your account
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="form-label text-sm">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      className="form-input pl-10 py-2 text-sm"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="form-label text-sm">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-input pl-10 pr-10 py-2 text-sm"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={loading}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember & Forgot */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 rounded border-gray-300"
                      disabled={loading}
                    />
                    <span className="text-xs text-gray-600">Remember me</span>
                  </label>
                  <a
                    href="#"
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Forgot password?
                  </a>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn btn-primary w-full justify-center py-2 text-sm"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>

              {/* Google & Microsoft login - commented out for now */}
              {/* <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white text-gray-500">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="btn btn-secondary justify-center py-2 text-sm">
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
                <button className="btn btn-secondary justify-center py-2 text-sm">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.4 24H0V8h11.4v16zM24 8v16h-11.4V8H24zm-11.4-8v6.8H0V0h12.6zm11.4 0v6.8H12.6V0H24z"/>
                  </svg>
                  Microsoft
                </button>
              </div> */}

              {/* Sign Up Link */}
              <p className="text-center mt-4 text-gray-600 text-sm">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
