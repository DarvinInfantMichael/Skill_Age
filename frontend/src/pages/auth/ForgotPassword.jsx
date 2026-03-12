import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import axiosInstance from "../../utils/axiosInstance";
import { API_ENDPOINTS } from "../../config/api";

// ─── Step indicator ──────────────────────────────────────────────────────────
const StepDot = ({ step, current, label }) => {
  const done = current > step;
  const active = current === step;
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
          done
            ? "bg-emerald-500 text-white"
            : active
              ? "bg-blue-600 text-white ring-4 ring-blue-100"
              : "bg-gray-100 text-gray-400"
        }`}
      >
        {done ? <CheckCircle2 className="w-5 h-5" /> : step}
      </div>
      <span
        className={`text-xs font-medium ${active ? "text-blue-600" : done ? "text-emerald-600" : "text-gray-400"}`}
      >
        {label}
      </span>
    </div>
  );
};

const StepConnector = ({ done }) => (
  <div
    className={`flex-1 h-0.5 mx-1 mb-4 transition-all ${done ? "bg-emerald-400" : "bg-gray-200"}`}
  />
);

// ─── Main Component ──────────────────────────────────────────────────────────
export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=new password, 4=done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // ── Step 1: Request OTP ────────────────────────────────────────────────────
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      setStep(2);
      startResendCooldown();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Resend cooldown timer ─────────────────────────────────────────────────
  const startResendCooldown = () => {
    setResendCooldown(60);
    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0 || resending) return;
    setError("");
    setResending(true);
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      setOtp(["", "", "", "", "", ""]);
      startResendCooldown();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  // ── OTP input handling ────────────────────────────────────────────────────
  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const next = [...otp];
    pasted.split("").forEach((ch, i) => {
      if (i < 6) next[i] = ch;
    });
    setOtp(next);
    document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus();
  };

  // ── Step 2: Submit OTP ────────────────────────────────────────────────────
  const handleVerifyOTP = (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    setError("");
    setStep(3);
  };

  // ── Step 3: Reset Password ────────────────────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        email,
        otp: otp.join(""),
        newPassword,
      });
      setStep(4);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reset password.";
      setError(msg);
      // If OTP is invalid/expired, send user back to step 2
      if (
        msg.toLowerCase().includes("otp") ||
        msg.toLowerCase().includes("expired")
      ) {
        setStep(2);
        setOtp(["", "", "", "", "", ""]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar minimal />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-md">
          {/* Step indicator */}
          {step < 4 && (
            <div className="flex items-center mb-8 px-2">
              <StepDot step={1} current={step} label="Email" />
              <StepConnector done={step > 1} />
              <StepDot step={2} current={step} label="Verify OTP" />
              <StepConnector done={step > 2} />
              <StepDot step={3} current={step} label="New Password" />
            </div>
          )}

          <div className="card">
            {/* ── Step 1: Email ────────────────────────────────────────── */}
            {step === 1 && (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 rounded-2xl mb-3">
                    <Mail className="w-7 h-7 text-blue-600" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    Forgot Password
                  </h1>
                  <p className="text-sm text-gray-500">
                    Enter your registered email address. We will send you a
                    6-digit OTP to reset your password.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSendOTP} className="space-y-4">
                  <div>
                    <label className="form-label text-sm">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        className="form-input pl-10 py-2 text-sm"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                        autoFocus
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary w-full justify-center py-2 text-sm"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Sending OTP...
                      </>
                    ) : (
                      "Send OTP"
                    )}
                  </button>
                </form>
              </>
            )}

            {/* ── Step 2: OTP ──────────────────────────────────────────── */}
            {step === 2 && (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-violet-100 rounded-2xl mb-3">
                    <KeyRound className="w-7 h-7 text-violet-600" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    Enter OTP
                  </h1>
                  <p className="text-sm text-gray-500">
                    We sent a 6-digit code to{" "}
                    <strong className="text-gray-700">{email}</strong>. The code
                    expires in 10 minutes.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <form onSubmit={handleVerifyOTP} className="space-y-5">
                  {/* OTP boxes */}
                  <div
                    className="flex justify-center gap-2"
                    onPaste={handleOtpPaste}
                  >
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-${index}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className={`w-11 h-13 text-center text-xl font-bold border-2 rounded-xl outline-none transition-all
                          ${digit ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-700"}
                          focus:border-violet-500 focus:ring-2 focus:ring-violet-100`}
                        style={{ height: "52px" }}
                        autoFocus={index === 0}
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-full justify-center py-2 text-sm"
                  >
                    Verify Code
                  </button>
                </form>

                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-500">
                    Didn&apos;t receive the code?{" "}
                    <button
                      type="button"
                      onClick={handleResendOTP}
                      disabled={resendCooldown > 0 || resending}
                      className="font-semibold text-blue-600 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      {resending
                        ? "Sending..."
                        : resendCooldown > 0
                          ? `Resend in ${resendCooldown}s`
                          : "Resend OTP"}
                    </button>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError("");
                  }}
                  className="mt-3 w-full text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change email address
                </button>
              </>
            )}

            {/* ── Step 3: New Password ─────────────────────────────────── */}
            {step === 3 && (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 rounded-2xl mb-3">
                    <Lock className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    New Password
                  </h1>
                  <p className="text-sm text-gray-500">
                    Set a strong new password for your account.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="form-label text-sm">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-input pl-10 pr-10 py-2 text-sm"
                        placeholder="Minimum 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        disabled={loading}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="form-label text-sm">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        className="form-input pl-10 py-2 text-sm"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Password strength hint */}
                  {newPassword.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {[1, 2, 3, 4].map((level) => {
                        const strength = Math.min(
                          4,
                          Math.floor(
                            (newPassword.length >= 6 ? 1 : 0) +
                              (/[A-Z]/.test(newPassword) ? 1 : 0) +
                              (/[0-9]/.test(newPassword) ? 1 : 0) +
                              (/[^a-zA-Z0-9]/.test(newPassword) ? 1 : 0),
                          ),
                        );
                        return (
                          <div
                            key={level}
                            className={`h-1 flex-1 rounded-full transition-all ${
                              level <= strength
                                ? strength <= 1
                                  ? "bg-red-400"
                                  : strength <= 2
                                    ? "bg-yellow-400"
                                    : strength <= 3
                                      ? "bg-blue-400"
                                      : "bg-emerald-400"
                                : "bg-gray-200"
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary w-full justify-center py-2 text-sm"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Resetting Password...
                      </>
                    ) : (
                      "Reset Password"
                    )}
                  </button>
                </form>
              </>
            )}

            {/* ── Step 4: Done ─────────────────────────────────────────── */}
            {step === 4 && (
              <div className="text-center py-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-5">
                  <ShieldCheck className="w-10 h-10 text-emerald-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Password Reset!
                </h1>
                <p className="text-gray-500 text-sm mb-6">
                  Your password has been successfully reset. You can now sign in
                  with your new password.
                </p>
                <Link
                  to="/login"
                  className="btn btn-primary w-full justify-center py-2 text-sm"
                >
                  Go to Sign In
                </Link>
              </div>
            )}

            {/* Back to login link */}
            {step !== 4 && (
              <p className="text-center mt-5 text-sm text-gray-500">
                Remember your password?{" "}
                <Link
                  to="/login"
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Sign in
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
