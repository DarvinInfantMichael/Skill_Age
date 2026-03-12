const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { EmailClient } = require("@azure/communication-email");
const User = require("../models/User");
const PasswordOTP = require("../models/PasswordOTP");

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Generate a 6-digit OTP as a zero-padded string */
const generateOTP = () => String(crypto.randomInt(100000, 1000000));

/** Send OTP via Azure Communication Services Email */
const sendOTPEmail = async (toEmail, otp) => {
  const connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
  if (!connectionString) {
    throw new Error(
      "Azure Communication Services is not configured. " +
        "Add AZURE_COMMUNICATION_CONNECTION_STRING and AZURE_COMMUNICATION_SENDER_EMAIL to .env",
    );
  }

  const senderAddress =
    process.env.AZURE_COMMUNICATION_SENDER_EMAIL || "DoNotReply@skillsage.ai";

  const client = new EmailClient(connectionString);

  const message = {
    senderAddress,
    content: {
      subject: "SkillSage AI – Your Password Reset OTP",
      plainText: `Your one-time password (OTP) for resetting your SkillSage AI password is:\n\n${otp}\n\nThis code expires in 10 minutes. If you did not request a password reset, please ignore this email.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#f9f9fb;padding:32px;border-radius:12px">
          <div style="text-align:center;margin-bottom:24px">
            <div style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a21caf);width:56px;height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 12px"></div>
            <h2 style="color:#1a1a2e;margin:0 0 4px;font-size:22px">Password Reset</h2>
            <p style="color:#6b7280;font-size:14px;margin:0">SkillSage AI</p>
          </div>
          <div style="background:#fff;border-radius:10px;padding:24px;border:1px solid #e5e7eb;margin-bottom:20px">
            <p style="color:#374151;margin:0 0 16px">Your one-time password reset code is:</p>
            <div style="text-align:center;margin:20px 0">
              <span style="display:inline-block;letter-spacing:12px;font-size:36px;font-weight:700;color:#7c3aed;background:#f5f3ff;padding:14px 20px;border-radius:10px;border:2px dashed #c4b5fd">${otp}</span>
            </div>
            <p style="color:#6b7280;font-size:13px;margin:16px 0 0;text-align:center">⏱ This code expires in <strong>10 minutes</strong></p>
          </div>
          <p style="color:#9ca3af;font-size:12px;text-align:center;margin:0">
            If you did not request this, you can safely ignore this email. Your password will not be changed.
          </p>
        </div>
      `,
    },
    recipients: { to: [{ address: toEmail }] },
  };

  const poller = await client.beginSend(message);
  const result = await poller.pollUntilDone();
  if (result.status !== "Succeeded") {
    throw new Error(
      `Email send failed: ${result.status} – ${result.error?.message || "unknown"}`,
    );
  }
};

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
      return res
        .status(400)
        .json({
          message: "OTP has expired or is invalid. Please request a new one.",
        });
    }

    // Brute-force guard
    if (record.attempts >= 5) {
      await PasswordOTP.updateOne({ _id: record._id }, { used: true });
      return res
        .status(400)
        .json({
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
