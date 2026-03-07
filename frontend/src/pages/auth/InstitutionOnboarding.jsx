import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Building2,
  Globe,
  User,
  Mail,
  CheckCircle,
} from "lucide-react";

export default function InstitutionOnboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    institutionName: "",
    domain: "",
    type: "",
    adminName: "",
    adminEmail: "",
    adminRole: "institution-admin",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      console.log("Onboarding complete:", formData);
      window.location.href = "/dashboard/institution-admin";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            SkillSage AI
          </span>
        </Link>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2, 3].map((num) => (
            <div key={num} className="flex items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  step >= num
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {step > num ? <CheckCircle className="w-6 h-6" /> : num}
              </div>
              {num < 3 && (
                <div
                  className={`w-16 h-1 rounded ${step > num ? "bg-blue-600" : "bg-gray-200"}`}
                ></div>
              )}
            </div>
          ))}
        </div>

        {/* Onboarding Card */}
        <div className="card animate-scaleIn">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Institution Details */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">
                    Institution Details
                  </h2>
                  <p className="text-gray-600">
                    Tell us about your institution
                  </p>
                </div>

                <div>
                  <label className="form-label">Institution Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      className="form-input pl-11"
                      placeholder="MIT College of Engineering"
                      value={formData.institutionName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          institutionName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Institution Type</label>
                  <select
                    className="form-input"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    required
                  >
                    <option value="">Select type</option>
                    <option value="university">University</option>
                    <option value="college">College</option>
                    <option value="institute">Institute</option>
                    <option value="school">School</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Domain</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      className="form-input pl-11"
                      placeholder="mitcoe.edu"
                      value={formData.domain}
                      onChange={(e) =>
                        setFormData({ ...formData, domain: e.target.value })
                      }
                      required
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    This will be used for tenant isolation and custom branding
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Admin Setup */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold mb-2">
                    Admin Account Setup
                  </h2>
                  <p className="text-gray-600">
                    Create the primary administrator account
                  </p>
                </div>

                <div>
                  <label className="form-label">Admin Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      className="form-input pl-11"
                      placeholder="John Doe"
                      value={formData.adminName}
                      onChange={(e) =>
                        setFormData({ ...formData, adminName: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Admin Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      className="form-input pl-11"
                      placeholder="admin@mitcoe.edu"
                      value={formData.adminEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, adminEmail: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    Admin Privileges
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>
                      • Manage all users (students, faculty, placement officers)
                    </li>
                    <li>• Configure departments and courses</li>
                    <li>• Access institution-wide analytics</li>
                    <li>• Manage subscription and billing</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Review & Confirm</h2>
                  <p className="text-gray-600">
                    Please verify your information
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Institution Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-medium">
                          {formData.institutionName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium capitalize">
                          {formData.type}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Domain:</span>
                        <span className="font-medium">{formData.domain}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Administrator</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-medium">
                          {formData.adminName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">
                          {formData.adminEmail}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Role:</span>
                        <span className="font-medium">Institution Admin</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="btn btn-secondary flex-1 justify-center"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                className="btn btn-primary flex-1 justify-center"
              >
                {step === 3 ? "Complete Setup" : "Continue"}
              </button>
            </div>
          </form>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link to="/" className="text-gray-600 hover:text-gray-900">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
