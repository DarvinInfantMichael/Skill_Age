const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { sendOTPEmail } = require("../utils/emailService");
const User = require("../models/User");
const PasswordOTP = require("../models/PasswordOTP");

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Generate a 6-digit OTP as a zero-padded string */
const generateOTP = () => String(crypto.randomInt(100000, 1000000));

// ─── Controllers ────────────────────────────────────────────────────────────

/**
 * @desc  Request a password reset OTP
 * @route POST /api/auth/forgot-password
 * @access Public
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res
        .status(400)
        .json({ message: "A valid email address is required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Always respond the same way to prevent email enumeration
    if (!user) {
      return res.json({
        success: true,
        message:
          "If an account with that email exists, you will receive an OTP shortly.",
      });
    }

    // Rate-limit: max 3 active (unused) OTPs per email
    const recentCount = await PasswordOTP.countDocuments({
      email: user.email,
      used: false,
      expiresAt: { $gt: new Date() },
    });
    if (recentCount >= 3) {
      return res.status(429).json({
        message:
          "Too many reset requests. Please wait a few minutes before trying again.",
      });
    }

    // Invalidate previous OTPs for this email
    await PasswordOTP.updateMany(
      { email: user.email, used: false },
      { used: true },
    );

    // Generate OTP
    const otp = generateOTP();
    const salt = await bcrypt.genSalt(10);
    const otpHash = await bcrypt.hash(otp, salt);

    // Store OTP
    await PasswordOTP.create({
      email: user.email,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      used: false,
    });

    // Send email
    await sendOTPEmail(user.email, otp);

    res.json({
      success: true,
      message:
        "If an account with that email exists, you will receive an OTP shortly.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    // Don't leak internal errors to the client
    res
      .status(500)
      .json({ message: "Failed to send reset email. Please try again later." });
  }
};

/**
 * @desc  Verify OTP and set a new password
 * @route POST /api/auth/reset-password
 * @access Public
 */
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .json({ message: "Email, OTP, and new password are required." });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find the most recent unused, non-expired OTP for this email
    const record = await PasswordOTP.findOne({
      email: normalizedEmail,
      used: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({
        message: "OTP has expired or is invalid. Please request a new one.",
      });
    }

    // Brute-force guard
    if (record.attempts >= 5) {
      await PasswordOTP.updateOne({ _id: record._id }, { used: true });
      return res.status(400).json({
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    const isMatch = await bcrypt.compare(otp.toString().trim(), record.otpHash);

    if (!isMatch) {
      await PasswordOTP.updateOne(
        { _id: record._id },
        { $inc: { attempts: 1 } },
      );
      const remainingAttempts = 5 - (record.attempts + 1);
      return res.status(400).json({
        message: `Incorrect OTP. ${remainingAttempts > 0 ? `${remainingAttempts} attempt(s) remaining.` : "Please request a new OTP."}`,
      });
    }

    // Mark OTP as used
    await PasswordOTP.updateOne({ _id: record._id }, { used: true });

    // Update user password (model's pre-save hook will hash it)
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Account not found." });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: "Password has been successfully reset. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res
      .status(500)
      .json({ message: "Failed to reset password. Please try again." });
  }
};
