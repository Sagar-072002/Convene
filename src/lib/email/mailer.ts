import "server-only";

import nodemailer, { type Transporter } from "nodemailer";

import { env } from "@/config/env";

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.EMAIL_FROM);
}

let transporter: Transporter | undefined;

function getTransporter(): Transporter {
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 8000,
    socketTimeout: 10000,
  });
  return transporter;
}

/**
 * Sends an email and reports whether it worked. Never throws: a failed email must not undo a
 * registration that was already saved, so failures are logged and returned as false.
 */
export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.warn("Email not configured; skipping email", { subject: message.subject });
    return false;
  }
  try {
    await getTransporter().sendMail({ from: env.EMAIL_FROM, ...message });
    return true;
  } catch (error) {
    console.error("Sending email failed", error);
    return false;
  }
}
