import express from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import Ticket from "../models/Ticket.js";
import { attachment } from "../middleware/attachment.js";
import { notify } from "../services/live.js";
import { outbound } from "../services/channels.js";
import protect, { ticketScope } from "../middleware/auth.js";

const router = express.Router();

// Get all messages for agents/admins inside their workspace.
router.get("/ticket/:ticketId", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.ticketId)) {
      return res.status(400).json({ message: "Invalid ticket ID" });
    }

    if (!(await Ticket.exists({ _id: req.params.ticketId, ...ticketScope(req.user) }))) {
      return res.status(404).json({ message: "Ticket not found." });
    }
    const messages = await Message.find({
      ticketId: req.params.ticketId,
      companyId: req.user.companyId,
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Agent message endpoint.
router.post("/", protect, attachment, async (req, res) => {
  try {
    const { ticketId, content } = req.body;

    if (!ticketId || !content?.trim()) {
      return res.status(400).json({ message: "ticketId and content are required." });
    }

    // Verify ticket is company's
    const ticket = await Ticket.findOne({
      _id: ticketId,
      ...ticketScope(req.user),
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    if (req.file && ticket.channel === "email") {
      return res.status(400).json({ message: "Email replies support text only." });
    }
    const message = await Message.create({
      ticketId,
      attachment: req.file,
      ...outbound(ticket),
      companyId: req.user.companyId,
      sender: "agent",
      senderName: req.user.name,
      content: content.trim(),
    });

    await Ticket.updateOne({ _id: ticketId, firstReplyAt: null }, {
      firstReplyAt: message.createdAt, firstResponder: req.user.userId,
    });
    // Move new tickets into in-progress after first agent reply.
    if (ticket.status === "open") {
      await Ticket.updateOne({ _id: ticketId, status: "open" }, { status: "in-progress" });
    }

    notify(ticket);
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Customer message endpoint (no login).
router.post("/customer", attachment, async (req, res) => {
  try {
    const { ticketId, companyId, content, guestToken } = req.body;

    if (!mongoose.isObjectIdOrHexString(ticketId) || !mongoose.isObjectIdOrHexString(companyId) ||
        typeof content !== "string" || !content.trim() || content.length > 5000 ||
        typeof guestToken !== "string" || !guestToken) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    const ticket = await Ticket.findOne({ _id: ticketId, companyId, guestToken });
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }
    if (ticket.status === "resolved" || ticket.status === "closed") {
      return res.status(409).json({
        message: "This ticket is already resolved. Please start a new chat.",
        code: "TICKET_RESOLVED",
      });
    }

    const message = await Message.create({
      ticketId,
      companyId,
      sender: "customer",
      attachment: req.file,
      jobAt: new Date(),
      senderName: ticket.customerName,
      content: content.trim(),
    });

    notify(ticket);
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Public read endpoint for customer chat restore and near real-time updates.
router.get("/customer/:ticketId", async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { after } = req.query;
    const guestToken = req.get("X-Guest-Token") || req.query.guestToken;

    if (!mongoose.Types.ObjectId.isValid(ticketId) || typeof guestToken !== "string" || !guestToken) {
      return res.status(400).json({ message: "Invalid request." });
    }

    const ticket = await Ticket.findOne({ _id: ticketId, guestToken }).select("status");
    if (!ticket) {
      return res.status(404).json({ message: "Session not found." });
    }

    const filter = { ticketId };
    if (after && mongoose.Types.ObjectId.isValid(after)) {
      filter._id = { $gt: new mongoose.Types.ObjectId(after) };
    }

    const messages = await Message.find(filter).sort({ _id: 1 }).limit(100);
    res.set("X-Ticket-Status", ticket.status);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
