import express from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import protect from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";
import { classifyAndRouteTicket } from "./ai.js";

const router = express.Router();

// Get all tickets for the authenticated workspace user.
router.get("/", protect, async (req, res) => {
  try {
    const filter = { companyId: req.user.companyId };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.priority) filter.priority = req.query.priority;

    // Agents only see their assigned tickets.
    if (req.user.role === "agent") {
      filter.assignedTo = new mongoose.Types.ObjectId(req.user.userId);
    }

    const tickets = await Ticket.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(tickets);
  } catch (error) {
    console.error("Get tickets error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Create a customer ticket from the public chat widget.
router.post("/", async (req, res) => {
  try {
    const { companyId, customerName, customerEmail, subject, firstMessage } =
      req.body;

    if (!companyId || !customerName || !subject) {
      return res.status(400).json({
        message: "companyId, customerName, and subject are required.",
      });
    }

    const ticket = await Ticket.create({
      companyId,
      customerName: customerName.trim(),
      customerEmail: customerEmail?.toLowerCase()?.trim() || "",
      subject: subject.trim(),
      guestToken: crypto.randomBytes(24).toString("hex"),
    });

    // Run classification asynchronously to keep chat startup fast.
    if (firstMessage) {
      setImmediate(async () => {
        try {
          await classifyAndRouteTicket(
            ticket._id,
            subject,
            firstMessage,
            companyId,
          );
        } catch (err) {
          console.error("Auto-classify failed (non-fatal):", err.message);
        }
      });
    }

    res.status(201).json(ticket);
  } catch (error) {
    console.error("Create ticket error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Validate a customer guest session for chat restore on reload.
router.get("/customer/session/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { guestToken } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id) || !guestToken) {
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
      companyId: req.user.companyId,
    }).populate("assignedTo", "name email");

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

    const ticket = await Ticket.findOneAndUpdate(
      { _id: req.params.id, companyId: req.user.companyId },
      updates,
      { new: true, runValidators: true },
    ).populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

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
      companyId: req.user.companyId,
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    res.json({ message: "Ticket deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
