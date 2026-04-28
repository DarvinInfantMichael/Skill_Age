/**
 * emailService.js
 * Shared Azure Communication Services email sender.
 * Uses a 15-second timeout on the poll to avoid hanging indefinitely.
 */
const { EmailClient } = require("@azure/communication-email");

/**
 * Send an email via Azure Communication Services.
 * @param {object} opts
 * @param {string} opts.to          - Recipient email address
 * @param {string} opts.subject     - Email subject
 * @param {string} opts.html        - HTML body
 * @param {string} [opts.text]      - Plain-text fallback (auto-stripped from html if omitted)
 * @returns {Promise<string>}       - Azure message ID
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
  const senderAddress    = process.env.AZURE_COMMUNICATION_SENDER_EMAIL;

  if (!connectionString || !senderAddress) {
    throw new Error(
      "Email service not configured. Set AZURE_COMMUNICATION_CONNECTION_STRING and AZURE_COMMUNICATION_SENDER_EMAIL in .env",
    );
  }

  const plainText = text || html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  const client  = new EmailClient(connectionString);
  const message = {
    senderAddress,
    content: { subject, plainText, html },
    recipients: { to: [{ address: to }] },
  };

  // beginSend submits the job; pollUntilDone can hang — race it against a 15s timeout
  const poller = await client.beginSend(message);

  const result = await Promise.race([
    poller.pollUntilDone(),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Email send timed out after 15 seconds")), 15000)
    ),
  ]);

  if (result.status !== "Succeeded") {
    throw new Error(
      result.error?.message || `Email send failed with status: ${result.status}`,
    );
  }

  return result.id || "sent";
};

// ── Pre-built templates ───────────────────────────────────────────────────────

/**
 * OTP email for password reset
 */
const sendOTPEmail = (toEmail, otp) =>
  sendEmail({
    to: toEmail,
    subject: "SkillSage – Your Password Reset OTP",
    text: `Your OTP for resetting your SkillSage password is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, ignore this email.`,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:40px 0">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#a21caf);padding:32px;text-align:center">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:12px;padding:10px 20px">
              <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px">SkillSage</span>
            </div>
            <p style="color:rgba(255,255,255,0.85);margin:10px 0 0;font-size:14px">AI-Powered Placement Platform</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px">
            <h2 style="color:#1a1a2e;margin:0 0 8px;font-size:20px">Password Reset Request</h2>
            <p style="color:#6b7280;margin:0 0 28px;font-size:14px;line-height:1.6">
              We received a request to reset your SkillSage password. Use the OTP below to proceed.
            </p>

            <!-- OTP Box -->
            <div style="background:#f5f3ff;border:2px dashed #c4b5fd;border-radius:12px;padding:24px;text-align:center;margin-bottom:28px">
              <p style="color:#7c3aed;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px">Your One-Time Password</p>
              <div style="letter-spacing:14px;font-size:40px;font-weight:700;color:#7c3aed;font-family:'Courier New',monospace">${otp}</div>
              <p style="color:#9ca3af;font-size:12px;margin:12px 0 0">⏱ Expires in <strong>10 minutes</strong></p>
            </div>

            <div style="background:#fef3c7;border-left:4px solid #f59e0b;border-radius:4px;padding:12px 16px;margin-bottom:24px">
              <p style="color:#92400e;font-size:13px;margin:0">
                <strong>Security tip:</strong> Never share this OTP with anyone. SkillSage staff will never ask for it.
              </p>
            </div>

            <p style="color:#9ca3af;font-size:12px;margin:0;line-height:1.6">
              If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #e5e7eb;text-align:center">
            <p style="color:#9ca3af;font-size:11px;margin:0">
              © ${new Date().getFullYear()} SkillSage AI · This is an automated message, please do not reply.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });

/**
 * Company mail from Placement Officer
 */
const sendCompanyMail = ({ toEmail, subject, body, companyName, senderName }) =>
  sendEmail({
    to: toEmail,
    subject,
    text: body,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:40px 0">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e40af,#3b82f6);padding:28px 40px">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <span style="color:#ffffff;font-size:20px;font-weight:700">SkillSage</span>
                  <span style="color:rgba(255,255,255,0.6);font-size:13px;margin-left:8px">Placement Cell</span>
                </td>
                <td align="right">
                  <span style="background:rgba(255,255,255,0.15);color:#ffffff;font-size:12px;padding:4px 12px;border-radius:20px">${companyName || "Company"}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px">
            <p style="color:#374151;font-size:15px;line-height:1.8;margin:0;white-space:pre-line">${body.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
          </td>
        </tr>

        <!-- Divider -->
        <tr><td style="padding:0 40px"><hr style="border:none;border-top:1px solid #e5e7eb;margin:0"></td></tr>

        <!-- Footer -->
        <tr>
          <td style="padding:20px 40px;background:#f9fafb">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <p style="color:#6b7280;font-size:12px;margin:0">
                    Sent via <strong>SkillSage Placement Cell</strong>${senderName ? ` by <strong>${senderName}</strong>` : ""}
                  </p>
                  <p style="color:#9ca3af;font-size:11px;margin:4px 0 0">
                    © ${new Date().getFullYear()} SkillSage AI · This is an official communication from the placement cell.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });

module.exports = { sendEmail, sendOTPEmail, sendCompanyMail };
