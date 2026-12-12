import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import protect from "../middleware/auth.js";
import Company from "../models/Company.js";
import Ticket from "../models/Ticket.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import mongoose from "mongoose";

const router = express.Router();

const isGeminiConfigured = Boolean(process.env.GEMINI_API_KEY);
const genAI = isGeminiConfigured
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;
const geminiModel = genAI?.getGenerativeModel({ model: "gemini-1.5-flash" });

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
  "A human agent will shortly reply to your query.";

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

// Helper: call Gemini.
const callGemini = async (prompt) => {
  if (!geminiModel) {
    throw new Error("Gemini API key is not configured.");
  }
  const result = await geminiModel.generateContent(prompt);
  return result.response.text();
};

// Helper: parse JSON safely.
const parseJSON = (text) => {
  const cleaned = text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();
  return JSON.parse(cleaned);
};

// Classify ticket category and priority.
router.post("/classify", protect, async (req, res) => {
  try {
    const { subject, firstMessage } = req.body;

    const prompt = `You are a customer support ticket classifier.
Return valid JSON only and no additional text.

Subject: "${subject}"
Message: "${firstMessage}"

Use this JSON format:
{"category": "Billing", "priority": "medium"}

Category options: Billing, Shipping, Technical, Complaint, General
Category guidance:
- Billing: payment, invoice, refund, subscription, charge
- Shipping: delivery, tracking, order, package
- Technical: bug, error, not working, app crash
- Complaint: angry or dissatisfied customer feedback
- General: everything else

Priority options: low, medium, high, urgent
Priority guidance:
- urgent: legal threat, severe escalation, system completely down
- high: significant blocker
- medium: normal issue
- low: simple question`;

    const result = await callGemini(prompt);
    const parsed = parseJSON(result);

    const validCategories = [
      "Billing",
      "Shipping",
      "Technical",
      "Complaint",
      "General",
    ];
    const validPriorities = ["low", "medium", "high", "urgent"];

    res.json({
      category: validCategories.includes(parsed.category)
        ? parsed.category
        : "General",
      priority: validPriorities.includes(parsed.priority)
        ? parsed.priority
        : "medium",
    });
  } catch (error) {
    console.error("Classify error:", error.message);
    res.json(classifyWithHeuristics(req.body.subject, req.body.firstMessage));
  }
});

// Suggest a professional response to the customer.
router.post("/suggest-reply", protect, async (req, res) => {
  try {
    const { ticketId } = req.body;

    const ticket = await Ticket.findOne({
      _id: ticketId,
      companyId: req.user.companyId,
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    const [messages, company] = await Promise.all([
      Message.find({ ticketId }).sort({ createdAt: 1 }).limit(20),
      Company.findById(req.user.companyId).select("settings.faqList"),
    ]);

    const conversationText = messages
      .map((m) => {
        const role = m.sender === "customer" ? "CUSTOMER" : "AGENT";
        return `${role}: ${m.content}`;
      })
      .join("\n");

    const faqText = (company?.settings?.faqList || [])
      .slice(0, 30)
      .map((f, i) => `${i + 1}. Q: ${f.question}\n   A: ${f.answer}`)
      .join("\n\n");

    const lastCustomerMessage = [...messages]
      .reverse()
      .find((m) => m.sender === "customer");
    const matchedFaq = keywordFaqMatch(
      company?.settings?.faqList || [],
      lastCustomerMessage?.content || "",
    );

    const prompt = `You are a professional and empathetic support agent.

Writing style rules:
- Friendly and professional
- Clear and concise (2-4 sentences)
- Acknowledge the customer's issue first
- Provide a concrete next step or solution
- Do not invent specific order numbers, dates, or facts
- Prefer FAQ-backed responses when relevant
- Avoid vague generic replies like "we are checking this"
- Use the full chat context, customer intent, and FAQs together
- This output is for an agent/admin to send directly to the customer
- Never mention internal routing, assignment, or "human agent will reply"
- If FAQ does not directly answer, still provide the best customer-ready response using conversation context and a concrete next step

Ticket Info: Category: ${ticket.category} | Priority: ${ticket.priority}

Conversation History:
---
${conversationText}
---

Relevant FAQ Knowledge:
---
${faqText || "No FAQ entries configured."}
---

Most relevant FAQ match for latest customer query:
${matchedFaq ? `Q: ${matchedFaq.question}\nA: ${matchedFaq.answer}` : "No reliable FAQ match"}

Reply to the customer's latest message only.
Return plain response text with no preamble and no quotes.`;

    if (isGeminiConfigured) {
      const reply = await callGemini(prompt);
      return res.json({ reply: reply.trim() });
    }

    const fallbackFaq = keywordFaqMatch(
      company?.settings?.faqList || [],
      lastCustomerMessage?.content || "",
    );
    const fallbackReply = fallbackFaq
      ? buildProfessionalFaqReply(fallbackFaq)
      : "I understand your concern. Thank you for your patience while we review this in detail. We will share the next actionable update shortly.";
    res.json({ reply: fallbackReply });
  } catch (error) {
    console.error("Suggest reply error:", error.message);
    const fallbackReply =
      "I understand your concern. Thank you for your patience while we review this in detail. We will share the next actionable update shortly.";
    res.json({ reply: fallbackReply });
  }
});

// Answer from FAQ when possible, otherwise route to human support.
router.post("/faq-check", async (req, res) => {
  try {
    const { companyId, customerMessage } = req.body;

    if (!companyId || !customerMessage) {
      return res.json({ answered: false });
    }

    const company = await Company.findById(companyId);

    if (
      !company ||
      !company.settings.aiEnabled ||
      !company.settings.faqList ||
      company.settings.faqList.length === 0
    ) {
      return res.json({ answered: false });
    }

    const faqText = company.settings.faqList
      .map(
        (f, i) => `${i + 1}. Question: ${f.question}\n   Answer: ${f.answer}`,
      )
      .join("\n\n");

    const matchedFaq = keywordFaqMatch(company.settings.faqList, customerMessage);

    if (!isGeminiConfigured) {
      if (matchedFaq) {
      return res.json({ answered: true, reply: buildProfessionalFaqReply(matchedFaq) });
      }
      return res.json({ answered: false });
    }

    const prompt = `You are a support assistant. Use only the FAQ content below.

IMPORTANT RULES:
1. Answer only from FAQ content.
2. If the answer is not clearly present, return exactly: NEEDS_HUMAN
3. Do not invent any information.
4. Keep response helpful and professional.

Company FAQs:
${faqText}

Customer Message: "${customerMessage}"

If this can be answered from FAQ, provide the answer. Otherwise return exactly: NEEDS_HUMAN`;

    const result = await callGemini(prompt);
    const trimmed = result.trim();

    if (trimmed.toUpperCase().includes("NEEDS_HUMAN")) {
      if (matchedFaq) {
      return res.json({ answered: true, reply: buildProfessionalFaqReply(matchedFaq) });
      }
      res.json({ answered: false });
    } else {
      res.json({ answered: true, reply: trimmed });
    }
  } catch (error) {
    console.error("FAQ check error:", error.message);
    try {
      const { companyId, customerMessage } = req.body;
      const company = await Company.findById(companyId).select("settings.faqList");
      const matchedFaq = keywordFaqMatch(
        company?.settings?.faqList || [],
        customerMessage || "",
      );
      if (matchedFaq) {
        return res.json({ answered: true, reply: matchedFaq.answer });
      }
    } catch {
      // Ignore secondary fallback errors.
    }
    res.json({ answered: false });
  }
});

// Generate customer-facing AI response for each incoming customer message.
router.post("/customer-reply", async (req, res) => {
  try {
    const { ticketId, companyId, customerMessage, guestToken } = req.body;

    if (!ticketId || !companyId || !customerMessage?.trim() || !guestToken) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    const ticket = await Ticket.findOne({ _id: ticketId, companyId, guestToken });
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    const [company, messages] = await Promise.all([
      Company.findById(companyId).select("settings.aiEnabled settings.faqList"),
      Message.find({ ticketId }).sort({ createdAt: -1 }).limit(20),
    ]);

    const faqList = company?.settings?.faqList || [];
    const customerMessageCount = messages.filter(
      (m) => m.sender === "customer",
    ).length;
    const isFirstCustomerQuestion = customerMessageCount <= 1;
    const matchedFaq = strictFaqMatch(faqList, customerMessage);
    if (matchedFaq) {
      return res.json({
        reply: buildProfessionalFaqReply(matchedFaq, {
          includeIntro: isFirstCustomerQuestion,
        }),
      });
    }

    // Secondary gate: Use previous conversation + FAQ, but allow answer only when confidence is high.
    if (isGeminiConfigured && faqList.length > 0) {
      try {
        const recentConversation = [...messages]
          .reverse()
          .slice(-10)
          .map((m) => `${m.sender.toUpperCase()}: ${m.content}`)
          .join("\n");
        const faqText = faqList
          .slice(0, 30)
          .map((f, i) => `${i + 1}. Q: ${f.question}\n   A: ${f.answer}`)
          .join("\n\n");

        const strictPrompt = `You are a strict support FAQ validator.

Rules:
1) Respond with FAQ answer only if customer query matches at least 90% confidence to an FAQ QUESTION.
2) You may use recent chat context to resolve pronouns or follow-up wording.
3) If confidence is below 90%, return NEEDS_HUMAN.
4) Never invent facts. Use only FAQ content.
5) Return valid JSON only:
   {"status":"FAQ","answer":"..."}
   or
   {"status":"NEEDS_HUMAN"}

Recent Conversation:
${recentConversation || "No prior conversation."}

Company FAQs:
${faqText}

Latest Customer Message:
"${customerMessage}"`;

        const result = await callGemini(strictPrompt);
        const parsed = parseJSON(result);
        if (
          parsed?.status === "FAQ" &&
          typeof parsed?.answer === "string" &&
          parsed.answer.trim()
        ) {
          const answer = parsed.answer.trim();
          return res.json({
            reply: isFirstCustomerQuestion
              ? `Thank you for your question. ${answer}`
              : answer,
          });
        }
      } catch (error) {
        error;
        // Fall through to human handoff.
      }
    }

    const handoffReply = buildHumanHandoffReply(isFirstCustomerQuestion);
    res.json({ reply: handoffReply });
  } catch (error) {
    console.error("Customer reply error:", error.message);
    res.json({
      reply: buildHumanHandoffReply(false),
    });
  }
});

// Internal async classifier + assignee router.
export const classifyAndRouteTicket = async (
  ticketId,
  subject,
  firstMessage,
  companyId,
) => {
  try {
    let category = "General";
    let priority = "medium";

    if (geminiModel) {
      const prompt = `Classify this support ticket. Return JSON only:
{"category":"Billing|Shipping|Technical|Complaint|General","priority":"low|medium|high|urgent"}
Subject: "${subject}"
Message: "${firstMessage}"`;
      const result = await geminiModel.generateContent(prompt);
      const parsed = parseJSON(result.response.text());
      category = parsed.category || category;
      priority = parsed.priority || priority;
    } else {
      const inferred = classifyWithHeuristics(subject, firstMessage);
      category = inferred.category;
      priority = inferred.priority;
    }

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

    await Ticket.findByIdAndUpdate(ticketId, {
      category,
      priority,
      assignedTo,
    });
  } catch (error) {
    console.error("❌ classifyAndRouteTicket error:", error.message);
  }
};

export default router;
