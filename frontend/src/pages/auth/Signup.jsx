import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building2,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import { AuthContext } from "../../context/AuthContext";

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState("student"); // 'student' | 'recruiter' | 'institution'
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      // Split name into firstName and lastName
      const nameParts = formData.firstName.split(" ");
      const firstName = nameParts[0] || formData.firstName;
      const lastName =
        nameParts.slice(1).join(" ") || formData.lastName || "User";

      const userData = {
        firstName,
        lastName,
        email: formData.email,
        password: formData.password,
        role:
          userType === "institution"
            ? "institutionadmin"
            : userType === "recruiter"
              ? "recruiter"
              : "student",
      };

      await signup(userData);

      if (userType === "institution") {
        navigate("/onboarding/institution");
      } else if (userType === "recruiter") {
        navigate("/dashboard/recruiter");
      } else {
        navigate("/dashboard/student");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar minimal />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-5xl flex gap-6">
          {/* User Type Selection - Left Side */}
          <div className="w-72 flex-shrink-0">
            <div className="card sticky top-24">
              <div className="mb-4">
                <h3 className="text-lg font-bold mb-1">Choose Account Type</h3>
                <p className="text-xs text-gray-600">
                  Select how you want to register
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setUserType("student")}
                  className={`w-full p-3 rounded-lg border-2 transition-all duration-300 hover:shadow-lg ${
                    userType === "student"
                      ? "border-blue-600 bg-blue-50 shadow-md"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        userType === "student"
                          ? "bg-gradient-to-br from-blue-500 to-blue-600"
                          : "bg-gray-100"
                      }`}
                    >
                      <User
                        className={`w-5 h-5 ${userType === "student" ? "text-white" : "text-gray-400"}`}
                      />
                    </div>
                    <div className="text-left flex-1">
                      <div
                        className={`text-sm font-semibold ${userType === "student" ? "text-blue-900" : "text-gray-700"}`}
                      >
                        Student
                      </div>
                      <div className="text-xs text-gray-600">
                        Individual account
                      </div>
                    </div>
                    {userType === "student" && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setUserType("recruiter")}
                  className={`w-full p-3 rounded-lg border-2 transition-all duration-300 hover:shadow-lg ${
                    userType === "recruiter"
                      ? "border-emerald-600 bg-emerald-50 shadow-md"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        userType === "recruiter"
                          ? "bg-gradient-to-br from-emerald-500 to-emerald-600"
                          : "bg-gray-100"
                      }`}
                    >
                      <Briefcase
                        className={`w-5 h-5 ${userType === "recruiter" ? "text-white" : "text-gray-400"}`}
                      />
                    </div>
                    <div className="text-left flex-1">
                      <div
                        className={`text-sm font-semibold ${userType === "recruiter" ? "text-emerald-900" : "text-gray-700"}`}
                      >
                        Recruiter
                      </div>
                      <div className="text-xs text-gray-600">Hire talent</div>
                    </div>
                    {userType === "recruiter" && (
                      <div className="w-2 h-2 bg-emerald-600 rounded-full"></div>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setUserType("institution")}
                  className={`w-full p-3 rounded-lg border-2 transition-all duration-300 hover:shadow-lg ${
                    userType === "institution"
                      ? "border-purple-600 bg-purple-50 shadow-md"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        userType === "institution"
                          ? "bg-gradient-to-br from-purple-500 to-purple-600"
                          : "bg-gray-100"
                      }`}
                    >
                      <Building2
                        className={`w-5 h-5 ${userType === "institution" ? "text-white" : "text-gray-400"}`}
                      />
                    </div>
                    <div className="text-left flex-1">
                      <div
                        className={`text-sm font-semibold ${userType === "institution" ? "text-purple-900" : "text-gray-700"}`}
                      >
                        Institution
                      </div>
                      <div className="text-xs text-gray-600">
                        College/University
                      </div>
                    </div>
                    {userType === "institution" && (
                      <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                    )}
                  </div>
                </button>
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs text-gray-600">
                  <strong>Tip:</strong> Student for learning, Recruiter for
                  hiring, Institution for campus setup.
                </p>
              </div>
            </div>
          </div>

          {/* Registration Form - Right Side */}
          <div className="flex-1 max-w-md mx-auto">
            {/* Signup Card */}
            <div className="card animate-scaleIn">
              <h1 className="text-2xl font-bold mb-1 text-center">
                Create Account
              </h1>
              <p className="text-gray-600 text-center mb-6 text-sm">
                {userType === "institution"
                  ? "Register your institution"
                  : userType === "recruiter"
                    ? "Create your recruiter workspace"
                    : "Get started with SkillSage AI"}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="form-label text-sm">
                    {userType === "institution"
                      ? "Institution Name"
                      : userType === "recruiter"
                        ? "Recruiter Name"
                        : "Full Name"}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      className="form-input pl-10 py-2 text-sm"
                      placeholder={
                        userType === "institution"
                          ? "MIT College"
                          : userType === "recruiter"
                            ? "Priya Sharma"
                            : "John Doe"
                      }
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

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

                {/* Confirm Password */}
                <div>
                  <label className="form-label text-sm">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      className="form-input pl-10 py-2 text-sm"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Terms */}
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-3.5 h-3.5 mt-0.5 rounded border-gray-300"
                    required
                    disabled={loading}
                  />
                  <span className="text-xs text-gray-600">
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Privacy Policy
                    </Link>
                  </span>
                </label>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn btn-primary w-full justify-center py-2 text-sm"
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </form>

              {/* Google & Microsoft signup - commented out for now */}
              {/* <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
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

              {/* Login Link */}
              <p className="text-center mt-4 text-gray-600 text-sm">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
