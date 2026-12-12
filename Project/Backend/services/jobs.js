import mongoose from "mongoose";
import Company from "../models/Company.js";
import User from "../models/User.js";
import Message from "../models/Message.js";
import Ticket from "../models/Ticket.js";
import { classifyAndRouteTicket, customerReply } from "../routes/ai.js";
import { sentiment } from "./knowledge.js";
import { notify } from "./live.js";
import { sendEmail, outbound } from "./channels.js";

async function processMessage(message, ticket) {
  if (message.sender !== "customer") {
    await sendEmail(ticket.contact, "Re: " + ticket.subject, message.content, "reply-" + message.id);
    return;
  }
  const company = await Company.findById(ticket.companyId);
  const [tone, reply] = await Promise.all([
    sentiment(message.content, company.settings.aiEnabled),
    customerReply(ticket, message.content),
  ]);
  const latest = await Message.findOne({ ticketId: ticket._id, sender: "customer" }).sort({ _id: -1 });
  if (!latest?._id.equals(message._id)) return;
  await Ticket.updateOne({ _id: ticket._id }, { sentiment: tone });
  if (reply && await Ticket.exists({ _id: ticket._id, status: "open", firstReplyAt: null })) {
    await Message.updateOne({ sourceId: "reply:" + message._id }, {
      $setOnInsert: {
        _id: new mongoose.Types.ObjectId(),
        ticketId: ticket._id, companyId: ticket.companyId, sender: "ai",
        senderName: "HelpdeskAI", content: reply, ...outbound(ticket),
      },
    }, { upsert: true });
  }
}

// Claim work on the original document. An expired lease is retried after a restart.
async function runOne(model, due, attempts) {
  const job = await model.findOneAndUpdate({ [due]: { $lte: new Date() } }, {
    $set: { [due]: new Date(Date.now() + 120000) }, $inc: { [attempts]: 1 },
  }, { returnDocument: "after", sort: { [due]: 1 } });
  if (!job) return;
  const claim = { _id: job._id, [attempts]: job[attempts] };
  const update = { [due]: null };
  let ticket;
  try {
    if (model === Ticket) {
      ticket = job;
      const initial = await Message.findOne({ ticketId: job._id, sender: "customer" }).sort({ _id: 1 });
      await classifyAndRouteTicket(job._id, job.subject, initial?.content || job.subject, job.companyId);
    } else {
      ticket = await Ticket.findById(job.ticketId);
      if (ticket) await processMessage(job, ticket);
      if (job.delivery) update.delivery = "sent";
    }
  } catch (error) {
    console.warn("Job failed", model.modelName, error.name);
    if (job[attempts] < 5) update[due] = new Date(Date.now() + 5000 * 2 ** job[attempts]);
    else if (job.delivery) update.delivery = "failed";
  }
  await model.updateOne(claim, { $set: update });
  if (ticket) notify(ticket);
}

export async function escalate() {
  const overdue = {
    dueAt: { $lte: new Date() }, firstReplyAt: null, escalatedAt: null,
    status: { $in: ["open", "in-progress"] },
  };
  for (const ticket of await Ticket.find(overdue).limit(100)) {
    const admin = await User.findOne({ companyId: ticket.companyId, role: "admin", isActive: true });
    if (!admin) continue;
    await Ticket.updateOne({ ...overdue, _id: ticket._id }, {
      priority: "urgent", assignedTo: admin._id, escalatedAt: new Date(),
    });
    notify(ticket);
  }
}

export function startJobs(server) {
  const active = new Set();
  function track(task) {
    active.add(task);
    task.catch((error) => console.warn("Worker error", error.name))
      .finally(() => active.delete(task));
  }
  const timer = setInterval(() => {
    if (active.size >= 8) return;
    track(runOne(Ticket, "routeAt", "routeAttempts"));
    track(runOne(Message, "jobAt", "attempts"));
  }, 500);
  const sla = setInterval(() => track(escalate()), 30000);
  async function stop() {
    clearInterval(timer);
    clearInterval(sla);
    await Promise.allSettled(active);
  }
  server.once("close", stop);
  return stop;
}
