import mongoose from "mongoose";
import { Router } from "express";
import crypto from "node:crypto";
import { Resend } from "resend";
import Company from "../models/Company.js";
import Ticket from "../models/Ticket.js";
import Message from "../models/Message.js";
import { notify } from "../services/live.js";

const router = Router();

async function receive(contact, content, id, subject) {
  const channel = "email";
  const company = await Company.findById(process.env.EMAIL_COMPANY_ID);
  if (!company) throw new Error("Missing channel company");
  const sourceId = channel + ":" + company.id + ":" + id;
  if (await Message.exists({ sourceId })) return;
  const filter = { companyId: company._id, channel, contact, status: { $in: ["open", "in-progress"] } };
  const ticket = await Ticket.findOneAndUpdate(filter, {
    $setOnInsert: {
      customerName: contact, customerEmail: contact,
      subject: (subject || content).slice(0, 100), status: "open",
      guestToken: crypto.randomBytes(24).toString("hex"),
      dueAt: new Date(Date.now() + company.slaMinutes * 60000), routeAt: new Date(),
    },
  }, { upsert: true, returnDocument: "after" });
  await Message.updateOne({ sourceId }, { $setOnInsert: {
    _id: new mongoose.Types.ObjectId(),
    companyId: company._id, ticketId: ticket._id, sender: "customer", senderName: contact,
    content: content.slice(0, 5000), jobAt: new Date(),
  } }, { upsert: true });
  notify(ticket);
}

router.post("/email", async (req, res) => {
  const { RESEND_API_KEY, RESEND_WEBHOOK_SECRET, EMAIL_COMPANY_ID, MAIL_REPLY_TO } = process.env;
  if (!RESEND_API_KEY || !RESEND_WEBHOOK_SECRET || !EMAIL_COMPANY_ID || !MAIL_REPLY_TO) {
    return res.sendStatus(503);
  }
  const client = new Resend(RESEND_API_KEY);
  let event;
  try {
    event = client.webhooks.verify({
      payload: req.body.toString("utf8"),
      headers: {
        id: req.get("svix-id"), timestamp: req.get("svix-timestamp"),
        signature: req.get("svix-signature"),
      },
      webhookSecret: RESEND_WEBHOOK_SECRET,
    });
  } catch {
    return res.sendStatus(400);
  }
  if (event.type !== "email.received") return res.sendStatus(200);
  const { data: email, error } = await client.emails.receiving.get(event.data.email_id);
  if (error || !email) return res.sendStatus(502);
  const address = (value) => (value.match(/<([^>]+)>/)?.[1] || value).trim().toLowerCase();
  const from = address(email.from);
  if (!email.to.some((to) => address(to) === address(MAIL_REPLY_TO)) ||
      from === address(process.env.MAIL_FROM || "") || from === address(MAIL_REPLY_TO) ||
      !/^[^\s,<>]+@[^\s,<>]+$/.test(from)) return res.sendStatus(200);
  const content = email.text?.trim() || email.html?.replace(/<[^>]*>/g, " ").trim() || email.subject;
  if (content) await receive(from, content, event.data.email_id, email.subject);
  res.sendStatus(200);
});

export default router;
