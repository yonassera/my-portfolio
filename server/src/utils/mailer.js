import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

function getTransporter() {
  if (!env.smtp) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Sends a contact form notification to the portfolio owner's email.
 * Fails gracefully if SMTP is not configured.
 */
export async function sendContactEmail({ name, email, subject, message }, toEmail) {
  const client = getTransporter();
  if (!client) {
    console.warn("[mailer] SMTP_USER / SMTP_PASS not set — skipping email delivery");
    return false;
  }

  const recipient = toEmail || env.adminEmail;
  const rawFrom = env.smtp.from || "";
  const fromHeader = rawFrom.includes("@")
    ? rawFrom
    : `"${rawFrom || "Portfolio Contact"}" <${env.smtp.user}>`;

  await client.sendMail({
    from: fromHeader,
    to: recipient,
    replyTo: `"${name}" <${email}>`,
    subject: `[Portfolio] ${subject}`,
    text: `New message from ${name} (${email})\n\nSubject: ${subject}\n\n${message}`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #18181b;">New Portfolio Message</h2>
        <p style="margin: 4px 0; color: #52525b;"><strong>From:</strong> ${escapeHtml(name)} (&lt;${escapeHtml(email)}&gt;)</p>
        <p style="margin: 4px 0 16px; color: #52525b;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <div style="padding: 14px; background: #f4f4f5; border-radius: 8px; color: #18181b; white-space: pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `,
  });
  return true;
}
