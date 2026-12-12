import { retrieve, answerFromDocs, localize } from "../services/knowledge.js";
import express from "express";
import { complete } from "../services/groq.js";
import { ticketScope } from "../middleware/auth.js";
import protect from "../middleware/auth.js";
import Company from "../models/Company.js";
import Ticket from "../models/Ticket.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import mongoose from "mongoose";

const router = express.Router();

const normalizeWord = (word = "") =>
  word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/(ing|ed|es|s)$/i, "");

const normalizeWords = (text = "") =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map(normalizeWord)
    .filter((word) => word.length > 2);

const keywordFaqMatch = (faqList = [], customerMessage = "") => {
  const queryWords = new Set(normalizeWords(customerMessage));
  if (queryWords.size === 0 || faqList.length === 0) return null;

  let best = null;
  for (const faq of faqList) {
    const questionWords = new Set(normalizeWords(faq.question || ""));
    const answerWords = new Set(normalizeWords(faq.answer || ""));
    const faqWords = new Set([...questionWords, ...answerWords]);
    if (faqWords.size === 0) continue;

    let overlap = 0;
    for (const word of queryWords) {
      if (faqWords.has(word)) overlap += 1;
    }

    const faqCoverage = overlap / faqWords.size;
    const queryCoverage = overlap / queryWords.size;
    const score = faqCoverage * 0.45 + queryCoverage * 0.55;

    if (!best || score > best.score) {
      best = { faq, score, overlap, faqCoverage, queryCoverage };
    }
  }

  if (!best) return null;

  // High-precision guardrail:
  // - require at least 2 overlapping keywords
  // - require both sides to be sufficiently covered
  // This avoids accidental matches like "store owner" when user asks "store timings".
  const isConfident =
    best.overlap >= 2 && best.queryCoverage >= 0.45 && best.score >= 0.42;

  return isConfident ? best.faq : null;
};

const strictFaqMatch = (faqList = [], customerMessage = "") => {
  const queryWords = new Set(normalizeWords(customerMessage));
  if (queryWords.size === 0 || faqList.length === 0) return null;

  let best = null;
  for (const faq of faqList) {
    const questionWords = new Set(normalizeWords(faq.question || ""));
    if (questionWords.size === 0) continue;

    let overlap = 0;
    for (const word of queryWords) {
      if (questionWords.has(word)) overlap += 1;
    }

    const faqCoverage = overlap / questionWords.size;
    const queryCoverage = overlap / queryWords.size;
    const score = faqCoverage * 0.75 + queryCoverage * 0.25;

    if (!best || score > best.score) {
      best = { faq, overlap, faqCoverage, queryCoverage, score };
    }
  }

  if (!best) return null;
  const strictMatch = best.faqCoverage >= 0.9 && best.overlap >= 2;
  return strictMatch ? best.faq : null;
};

const buildProfessionalFaqReply = (faq, { includeIntro = false } = {}) => {
  if (!faq?.answer) return "";
  const cleanAnswer = faq.answer.trim();
  return includeIntro
    ? `Thank you for your question. ${cleanAnswer}`
    : cleanAnswer;
};

const HUMAN_HANDOFF_MESSAGE =
  "Your question is in the support queue for a team member to review.";

const buildHumanHandoffReply = (isFirstCustomerQuestion) =>
  isFirstCustomerQuestion
    ? `Thank you for your question. ${HUMAN_HANDOFF_MESSAGE}`
    : HUMAN_HANDOFF_MESSAGE;

const classifyWithHeuristics = (subject = "", firstMessage = "") => {
  const text = `${subject} ${firstMessage}`.toLowerCase();

  let category = "General";
  if (/(refund|invoice|payment|charge|subscription|billing)/.test(text)) {
    category = "Billing";
  } else if (/(delivery|shipping|track|courier|package|order)/.test(text)) {
    category = "Shipping";
  } else if (/(error|bug|crash|not working|issue|broken|failed)/.test(text)) {
    category = "Technical";
  } else if (/(angry|frustrated|complaint|worst|bad service)/.test(text)) {
    category = "Complaint";
  }

  let priority = "medium";
  if (/(legal|urgent|immediately|critical|completely down)/.test(text)) {
    priority = "urgent";
  } else if (/(blocked|cannot|failed payment|major|outage)/.test(text)) {
    priority = "high";
  } else if (/(question|clarify|curious|how to)/.test(text)) {
    priority = "low";
  }

  return { category, priority };
};

export async function classify(subject, firstMessage, enabled = true) {
  const categories = Ticket.schema.path("category").enumValues;
  const priorities = Ticket.schema.path("priority").enumValues;
  if (enabled) {
    const result = await complete(
      `Classify this ticket. Choose category from ${categories.join(", ")} and priority from ${priorities.join(", ")}. Return fields category and priority.`,
      { subject, firstMessage },
    );
    if (categories.includes(result?.category) && priorities.includes(result?.priority)) {
      return { category: result.category, priority: result.priority };
    }
  }
  return classifyWithHeuristics(subject, firstMessage);
}

router.post("/classify", protect, async (req, res) => {
  const { subject, firstMessage } = req.body;
  const company = await Company.findById(req.user.companyId);
  res.json(await classify(subject, firstMessage, company.settings.aiEnabled));
});

async function history(ticketId) {
  const messages = await Message.find({ ticketId }).sort({ _id: -1 }).limit(20)
    .select("sender content -_id").lean();
  return messages.reverse();
}

router.post("/suggest-reply", protect, async (req, res) => {
  const { ticketId } = req.body;
  const ticket = await Ticket.findOne({ _id: ticketId, ...ticketScope(req.user) });
  if (!ticket) return res.status(404).json({ message: "Ticket not found." });
  const [messages, company] = await Promise.all([
    history(ticketId), Company.findById(ticket.companyId),
  ]);
  const { faqList, aiEnabled } = company.settings;
  if (!aiEnabled) return res.status(409).json({ message: "AI is disabled by your admin." });
  const latest = messages.findLast((message) => message.sender === "customer");
  const faq = keywordFaqMatch(faqList, latest?.content);
  const draft = await complete(
    "Use the selected language or match the customer for Auto. Use supplied document excerpts. Draft a concise professional reply to the latest customer message. Use FAQs when relevant. Ask for missing details and never invent facts. Return a string field reply.",
    { messages, language: ticket.language, documents: retrieve(company.articles, latest?.content || ticket.subject), category: ticket.category, priority: ticket.priority, faqs: faqList.slice(0, 30), faq },
  );
  const reply = typeof draft?.reply === "string" && draft.reply.trim().length <= 5000
    ? draft.reply.trim() : "";
  res.json({ reply: reply || faq?.answer || "Thank you for reaching out. Could you share any additional details that would help us investigate?" });
});

// The model can select a stored answer but cannot author customer-facing policy.
export async function matchFaq(faqs, question, messages = []) {
  const direct = strictFaqMatch(faqs, question);
  if (direct || !faqs.length) return direct;
  const questions = faqs.slice(0, 30).map((faq) => faq.question);
  const choice = await complete(
    "Select the FAQ question that clearly matches the latest question. Return its zero-based integer index in field index, or -1 if uncertain.",
    { questions, question, messages: messages.slice(-10) },
  );
  if (Number.isInteger(choice?.index) && choice.index >= 0 && choice.index < questions.length) {
    return faqs[choice.index];
  }
  return null;
}

router.post("/faq-check", async (req, res) => {
  const { companyId, customerMessage } = req.body;
  if (!mongoose.isObjectIdOrHexString(companyId) || typeof customerMessage !== "string") {
    return res.json({ answered: false });
  }
  const company = await Company.findById(companyId);
  if (!company?.settings.aiEnabled) return res.json({ answered: false });
  const faq = await matchFaq(company.settings.faqList, customerMessage);
  res.json(faq ? { answered: true, reply: faq.answer } : { answered: false });
});

export async function customerReply(ticket, customerMessage) {
  const [company, messages] = await Promise.all([
    Company.findById(ticket.companyId), history(ticket._id),
  ]);
  if (!company?.settings.aiEnabled || ticket.status !== "open" ||
      messages.some((message) => message.sender === "agent")) return null;

  const faq = await matchFaq(company.settings.faqList, customerMessage, messages);
  const includeIntro = messages.filter((m) => m.sender === "customer").length <= 1;
  if (!faq) {
    const answer = await answerFromDocs(company.articles, customerMessage, ticket.language);
    if (answer) return answer;
  }
  const reply = faq ? buildProfessionalFaqReply(faq, { includeIntro }) : buildHumanHandoffReply(includeIntro);
  return localize(reply, customerMessage, ticket.language);
}

router.post("/customer-reply", async (req, res) => {
  const { ticketId, companyId, guestToken, customerMessage } = req.body;
  if (typeof guestToken !== "string" || typeof customerMessage !== "string" ||
      !mongoose.isObjectIdOrHexString(ticketId) || !mongoose.isObjectIdOrHexString(companyId)) {
    return res.status(400).json({ message: "Invalid session." });
  }
  const ticket = await Ticket.findOne({ _id: ticketId, companyId, guestToken });
  if (!ticket) return res.status(404).json({ message: "Ticket not found." });
  res.json({ reply: await customerReply(ticket, customerMessage) });
});

// Internal async classifier + assignee router.
export const classifyAndRouteTicket = async (
  ticketId,
  subject,
  firstMessage,
  companyId,
) => {
  const company = await Company.findById(companyId);
  const { category, priority } = await classify(subject, firstMessage, company.settings.aiEnabled);

  // Find best assignee.
  let assignedTo = null;
  const companyObjId = new mongoose.Types.ObjectId(companyId);

  if (
    priority === "urgent" ||
    priority === "high" ||
    category === "Billing" ||
    category === "Complaint"
  ) {
    // High-risk cases are assigned to admin first.
    const admin = await User.findOne({
      companyId: companyObjId,
      role: "admin",
      isActive: true,
    });
    assignedTo = admin?._id || null;
  } else {
    // Otherwise assign to least busy agent.
    const agents = await User.find({
      companyId: companyObjId,
      role: "agent",
      isActive: true,
    });

    if (agents.length > 0) {
      const loads = await Promise.all(
        agents.map(async (agent) => ({
          id: agent._id,
          count: await Ticket.countDocuments({
            assignedTo: agent._id,
            status: { $in: ["open", "in-progress"] },
          }),
        })),
      );

      loads.sort((a, b) => a.count - b.count);
      assignedTo = loads[0].id;
    } else {
      // Fallback to admin when no agent is active.
      const admin = await User.findOne({
        companyId: companyObjId,
        role: "admin",
        isActive: true,
      });
      assignedTo = admin?._id || null;
    }
  }

  await Ticket.findOneAndUpdate({ _id: ticketId, assignedTo: null }, {
    category,
    priority,
    assignedTo,
  });
};

export default router;
