import express from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import Ticket from "../models/Ticket.js";
import protect from "../middleware/auth.js";

const router = express.Router();

// Get all messages for agents/admins inside their workspace.
router.get("/ticket/:ticketId", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.ticketId)) {
      return res.status(400).json({ message: "Invalid ticket ID" });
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
router.post("/", protect, async (req, res) => {
  try {
    const { ticketId, content } = req.body;

    if (!ticketId || !content?.trim()) {
      return res.status(400).json({ message: "ticketId and content are required." });
    }

    // Verify ticket is company's
    const ticket = await Ticket.findOne({
      _id: ticketId,
      companyId: req.user.companyId,
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    const message = await Message.create({
      ticketId,
      companyId: req.user.companyId,
      sender: "agent",
      senderName: req.user.name,
      content: content.trim(),
    });

    // Move new tickets into in-progress after first agent reply.
    if (ticket.status === "open") {
      await Ticket.findByIdAndUpdate(ticketId, { status: "in-progress" });
    }

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Customer message endpoint (no login).
router.post("/customer", async (req, res) => {
  try {
    const { ticketId, companyId, customerName, content, guestToken } = req.body;

    if (!ticketId || !companyId || !customerName || !content?.trim() || !guestToken) {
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
      senderName: customerName.trim(),
      content: content.trim(),
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// AI message endpoint for public customer flow.
router.post("/ai", async (req, res) => {
  try {
    const { ticketId, companyId, content, guestToken, senderName } = req.body;

    if (!ticketId || !companyId || !content?.trim() || !guestToken) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    const ticket = await Ticket.findOne({ _id: ticketId, companyId, guestToken });
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    const message = await Message.create({
      ticketId,
      companyId,
      sender: "ai",
      senderName: senderName?.trim() || "HelpdeskAI",
      content: content.trim(),
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Public read endpoint for customer chat restore and near real-time updates.
router.get("/customer/:ticketId", async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { guestToken, after } = req.query;

    if (!mongoose.Types.ObjectId.isValid(ticketId) || !guestToken) {
      return res.status(400).json({ message: "Invalid request." });
    }

    const ticket = await Ticket.findOne({ _id: ticketId, guestToken }).select("_id");
    if (!ticket) {
      return res.status(404).json({ message: "Session not found." });
    }

    const filter = { ticketId };
    if (after && mongoose.Types.ObjectId.isValid(after)) {
      filter._id = { $gt: new mongoose.Types.ObjectId(after) };
    }

    const messages = await Message.find(filter).sort({ createdAt: 1 }).limit(100);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
