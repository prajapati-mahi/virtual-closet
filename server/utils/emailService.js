import nodemailer from "nodemailer";

/**
 * Email & OTP Service
 * Handles password reset links and 6-digit OTP verification codes.
 */

let transporter;

try {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
} catch (err) {
  console.log("Email transporter initialization skipped (mock mode active):", err.message);
}

export async function sendOtpEmail(toEmail, otpCode) {
  const subject = "Your Virtual Closet Verification Code";
  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; background: #0B0B0C; color: #FAFAFA; border-radius: 12px; border: 1px solid #27272A;">
      <h2 style="color: #D4AF37; margin-bottom: 8px; font-weight: 300; letter-spacing: 2px;">VIRTUAL CLOSET</h2>
      <p style="color: #A1A1AA; font-size: 14px;">Your one-time authentication code is:</p>
      <div style="background: #18181B; padding: 18px; text-align: center; border-radius: 8px; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #10B981; margin: 20px 0;">
        ${otpCode}
      </div>
      <p style="color: #71717A; font-size: 12px;">This code expires in 10 minutes. If you did not request this, please disregard this email.</p>
    </div>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: '"Virtual Closet" <no-reply@virtualcloset.ai>',
        to: toEmail,
        subject,
        html,
      });
      return { success: true };
    } catch (err) {
      console.warn("SMTP send failed, falling back to console log:", err.message);
    }
  }

  // Fallback in dev/mock environment
  console.log(`\n========================================`);
  console.log(`[VIRTUAL CLOSET OTP] To: ${toEmail} | Code: ${otpCode}`);
  console.log(`========================================\n`);
  return { success: true, simulated: true, otpCode };
}

export async function sendPasswordResetEmail(toEmail, resetToken) {
  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/auth?token=${resetToken}&mode=reset`;
  const subject = "Reset Your Virtual Closet Password";
  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; background: #0B0B0C; color: #FAFAFA; border-radius: 12px; border: 1px solid #27272A;">
      <h2 style="color: #D4AF37; margin-bottom: 8px; font-weight: 300; letter-spacing: 2px;">VIRTUAL CLOSET</h2>
      <p style="color: #A1A1AA; font-size: 14px;">You requested a password reset. Click the button below to choose a new password:</p>
      <div style="text-align: center; margin: 24px 0;">
        <a href="${resetUrl}" style="background: #D4AF37; color: #000; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">Reset Password</a>
      </div>
      <p style="color: #71717A; font-size: 12px;">Link expires in 1 hour. If you did not request this, your account is secure.</p>
    </div>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: '"Virtual Closet" <no-reply@virtualcloset.ai>',
        to: toEmail,
        subject,
        html,
      });
      return { success: true };
    } catch (err) {
      console.warn("SMTP reset send failed, falling back to console log:", err.message);
    }
  }

  console.log(`\n========================================`);
  console.log(`[VIRTUAL CLOSET RESET] To: ${toEmail} | URL: ${resetUrl}`);
  console.log(`========================================\n`);
  return { success: true, simulated: true, resetUrl };
}
