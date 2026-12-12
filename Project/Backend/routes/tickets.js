import express from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import Company from "../models/Company.js";
import { attachment } from "../middleware/attachment.js";
import { notify } from "../services/live.js";
import Message from "../models/Message.js";
import protect, { ticketScope } from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";


const router = express.Router();

// Get all tickets for the authenticated workspace user.
router.get("/", protect, async (req, res) => {
  try {
    const filter = ticketScope(req.user);

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.priority) filter.priority = req.query.priority;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const search = String(req.query.search || "").trim().slice(0, 200);
    if (search) {
      const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ subject: pattern }, { customerName: pattern }];
    }

    const tickets = await Ticket.find(filter)
      .populate("assignedTo", "name email")
      .select("-guestToken")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * 100)
      .limit(101);

    res.set("X-Has-More", String(tickets.length > 100));
    tickets.splice(100);

    res.json(tickets);
  } catch (error) {
    console.error("Get tickets error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Create a customer ticket from the public chat widget.
router.post("/", attachment, async (req, res) => {
  try {
    const { companyId, customerName, customerEmail, subject, firstMessage } =
      req.body;

    if (!mongoose.isObjectIdOrHexString(companyId) ||
        typeof customerName !== "string" || !customerName.trim() ||
        typeof subject !== "string" || !subject.trim() ||
        (firstMessage != null && (typeof firstMessage !== "string" || firstMessage.length > 5000))) {
      return res.status(400).json({
        message: "companyId, customerName, and subject are required.",
      });
    }

    if (req.body.saveFirstMessage === true && !firstMessage?.trim()) {
      return res.status(400).json({ message: "A first message is required." });
    }
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found." });
    }
    const ticket = await Ticket.create({
      companyId,
      customerName: customerName.trim(),
      customerEmail: customerEmail?.toLowerCase()?.trim() || "",
      subject: subject.trim(),
      dueAt: new Date(Date.now() + company.slaMinutes * 60000),
      routeAt: new Date(),
      language: ["English", "Hindi", "Malayalam", "Tamil", "Spanish", "French", "German"].includes(req.body.language)
        ? req.body.language : "Auto",
      guestToken: crypto.randomBytes(24).toString("hex"),
    });

    // Older clients submit the first message separately.
    let initialMessage;
    if (req.body.saveFirstMessage === true) {
      try {
        initialMessage = await Message.create({
          ticketId: ticket._id, companyId, sender: "customer",
          senderName: ticket.customerName, content: firstMessage, attachment: req.file, jobAt: new Date(),
        });
      } catch (error) {
        await Ticket.deleteOne({ _id: ticket._id });
        throw error;
      }
    }
    notify(ticket);
    res.status(201).json({ ...ticket.toObject(), initialMessage });

  } catch (error) {
    console.error("Create ticket error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Validate a customer guest session for chat restore on reload.
router.get("/customer/session/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const guestToken = req.get("X-Guest-Token") || req.query.guestToken;

    if (!mongoose.Types.ObjectId.isValid(id) || typeof guestToken !== "string" || !guestToken) {
      return res.status(400).json({ message: "Invalid session request." });
    }

    const ticket = await Ticket.findOne({
      _id: id,
      guestToken,
    }).select("companyId customerName customerEmail subject status createdAt");

    if (!ticket) {
      return res.status(404).json({ message: "Session not found." });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single ticket for authenticated agents/admins.
router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket ID" });
    }

    const ticket = await Ticket.findOne({
      _id: req.params.id,
      ...ticketScope(req.user),
    }).select("-guestToken").populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update ticket fields from the dashboard.
router.patch("/:id", protect, async (req, res) => {
  try {
    // Only allow selected fields from the client.
    const allowedUpdates = ["status", "priority", "assignedTo", "category"];
    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if ("assignedTo" in updates) {
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Only admins can assign tickets." });
      }
      if (updates.assignedTo !== null && (!mongoose.isObjectIdOrHexString(updates.assignedTo) ||
          !(await User.exists({ _id: updates.assignedTo, companyId: req.user.companyId, isActive: true })))) {
        return res.status(400).json({ message: "Choose an active team member." });
      }
    }
    if (updates.status) {
      updates.resolvedAt = ["resolved", "closed"].includes(updates.status) ? new Date() : null;
    }
    const ticket = await Ticket.findOneAndUpdate(
      { _id: req.params.id, ...ticketScope(req.user) },
      updates,
      { returnDocument: "after", runValidators: true },
    ).select("-guestToken").populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    notify(ticket);
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a ticket (admin only).
router.delete("/:id", protect, roleCheck("admin"), async (req, res) => {
  try {
    const ticket = await Ticket.findOneAndDelete({
      _id: req.params.id,
      ...ticketScope(req.user),
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    notify(ticket);
    await Message.deleteMany({ ticketId: ticket._id, companyId: ticket.companyId });
    res.json({ message: "Ticket deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
