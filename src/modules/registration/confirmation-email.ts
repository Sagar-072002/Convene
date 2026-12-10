import { escapeHtml } from "@/lib/email/escape";
import type { MailMessage } from "@/lib/email/mailer";
import { formatDate } from "@/lib/format";

export interface ConfirmationEmailData {
  to: string;
  fullName: string;
  registrationCode: string;
  ticketCategoryName: string;
  eventName: string;
  eventDate: Date;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "OFFLINE";
  venue: string | null;
  confirmationUrl: string;
}

export function buildConfirmationEmail(data: ConfirmationEmailData): MailMessage {
  const where = data.mode === "ONLINE" ? "Online" : (data.venue ?? "To be announced");
  const when = `${formatDate(data.eventDate)}, ${data.startTime} - ${data.endTime}`;

  const text = [
    `Hi ${data.fullName},`,
    "",
    `You're registered for ${data.eventName}.`,
    "",
    `Registration ID: ${data.registrationCode}`,
    `Ticket: ${data.ticketCategoryName}`,
    `When: ${when}`,
    `Where: ${where}`,
    "",
    `View your confirmation: ${data.confirmationUrl}`,
  ].join("\n");

  const html = `<!doctype html>
<html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px;">
    <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;padding:32px;">
      <tr><td>
        <h1 style="margin:0 0 8px;font-size:22px;">You're registered!</h1>
        <p style="margin:0 0 20px;color:#475569;">Hi ${escapeHtml(data.fullName)}, your spot at <strong>${escapeHtml(data.eventName)}</strong> is confirmed.</p>
        <div style="background:#effafa;border-radius:8px;padding:16px;text-align:center;margin-bottom:20px;">
          <div style="font-size:12px;color:#006868;text-transform:uppercase;letter-spacing:1px;">Registration ID</div>
          <div style="font-size:24px;font-weight:bold;letter-spacing:2px;">${escapeHtml(data.registrationCode)}</div>
        </div>
        <table role="presentation" width="100%" cellpadding="6" style="font-size:14px;">
          <tr><td style="color:#64748b;width:90px;">Ticket</td><td>${escapeHtml(data.ticketCategoryName)}</td></tr>
          <tr><td style="color:#64748b;">When</td><td>${escapeHtml(when)}</td></tr>
          <tr><td style="color:#64748b;">Where</td><td>${escapeHtml(where)}</td></tr>
        </table>
        <p style="margin:24px 0 0;"><a href="${escapeHtml(data.confirmationUrl)}" style="background:#008080;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">View confirmation</a></p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  return { to: data.to, subject: `You're registered: ${data.eventName}`, html, text };
}
