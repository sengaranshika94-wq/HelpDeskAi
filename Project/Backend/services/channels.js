import { Resend } from "resend";

export function emailReady() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
}

export async function sendEmail(to, subject, text, idempotencyKey) {
  if (!emailReady()) throw new Error("Mail unavailable");
  const client = new Resend(process.env.RESEND_API_KEY);
  const { error } = await client.emails.send({
    from: process.env.MAIL_FROM, to, subject, text,
    replyTo: process.env.MAIL_REPLY_TO || undefined,
  }, { idempotencyKey });
  if (error) throw new Error("Email delivery failed");
}

export function outbound(ticket) {
  return ticket.channel === "email" ? { jobAt: new Date(), delivery: "pending" } : {};
}
