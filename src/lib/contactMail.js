import nodemailer from "nodemailer";
import { getContactConfig } from "./contactConfig";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createTransporter(smtpUser, smtpPass) {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
  });
}

function acknowledgmentContent(name, message) {
  const firstName = String(name).trim().split(/\s+/)[0] || "there";
  const text = [
    `Dear ${firstName},`,
    "",
    "Thank you for contacting SUH Tech. We have received your message and our team will review it shortly.",
    "",
    "A member of our team will get back to you with the next steps or a resolution as soon as possible, typically within 1–2 business days.",
    "",
    "For your reference, here is a copy of what you submitted:",
    "",
    message,
    "",
    "If your request is urgent, please reply to this email or reach us at reply@suhtech.in / +91 81789 39033.",
    "",
    "Warm regards,",
    "SUH Tech Private Limited",
    "https://www.suhtech.top",
  ].join("\n");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#1f2937;max-width:600px;margin:0 auto;">
      <p>Dear ${escapeHtml(firstName)},</p>
      <p>Thank you for contacting <strong>SUH Tech</strong>. We have received your message and our team will review it shortly.</p>
      <p>A member of our team will get back to you with the next steps or a resolution as soon as possible, typically within <strong>1–2 business days</strong>.</p>
      <p style="margin-top:24px;"><strong>Your message:</strong></p>
      <blockquote style="margin:0;padding:12px 16px;background:#f8f7ff;border-left:4px solid #7c3aed;border-radius:8px;color:#374151;">
        ${escapeHtml(message).replace(/\n/g, "<br/>")}
      </blockquote>
      <p style="margin-top:24px;">If your request is urgent, please reply to this email or reach us at
        <a href="mailto:reply@suhtech.in">reply@suhtech.in</a> / +91 81789 39033.</p>
      <p style="margin-top:28px;">
        Warm regards,<br/>
        <strong>SUH Tech Private Limited</strong><br/>
        <a href="https://www.suhtech.top">www.suhtech.top</a>
      </p>
    </div>
  `;

  return { text, html };
}

export async function sendContactEmail({ name, email, phone, message }) {
  const { smtpUser, smtpPass, contactReceiver } = getContactConfig();

  if (!smtpUser || !smtpPass) {
    throw new Error("SMTP is not configured");
  }

  const transporter = createTransporter(smtpUser, smtpPass);

  await transporter.sendMail({
    from: `"SUH Tech" <${smtpUser}>`,
    to: contactReceiver,
    replyTo: email,
    subject: `New contact form message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`,
    html: `
      <h2>New contact form submission</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
    `,
  });

  // The enquiry has reached us by now, so a failed acknowledgement is not a failed submission.
  const ack = acknowledgmentContent(name, message);
  await transporter.sendMail({
    from: `"SUH Tech" <${smtpUser}>`,
    to: email,
    replyTo: contactReceiver,
    subject: "We've received your message — SUH Tech",
    text: ack.text,
    html: ack.html,
  }).catch((error) => console.error(`[contact] acknowledgement not sent: ${error.code || error.name}`));
}
