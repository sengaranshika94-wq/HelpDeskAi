import express from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Ticket from "../models/Ticket.js";
import Company from "../models/Company.js";
import protect from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";

const router = express.Router();

// ── GET /api/users ────────────────────────────────────────────────
router.get("/", protect, roleCheck("admin"), async (req, res) => {
  try {
    const users = await User.find({ companyId: req.user.companyId }).select(
      "-password",
    );
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── POST /api/users ───────────────────────────────────────────────
router.post("/", protect, roleCheck("admin"), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res
        .status(400)
        .json({ message: "This email is already in use." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      companyId: req.user.companyId,
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role === "admin" ? "admin" : "agent",
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email is already registered." });
    }
    res.status(500).json({ message: error.message });
  }
});

// ── PATCH /api/users/:id ──────────────────────────────────────────
router.patch("/:id", protect, roleCheck("admin"), async (req, res) => {
  try {
    if (req.params.id === req.user.userId && (req.body.isActive === false || req.body.role === "agent")) {
      return res.status(400).json({ message: "You cannot disable your own administrator account." });
    }
    const allowedUpdates = ["isActive", "role", "name"];
    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, companyId: req.user.companyId },
      updates,
      { returnDocument: "after", runValidators: true },
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found." });
    if (!user.isActive) {
      await Ticket.updateMany({
        companyId: req.user.companyId, assignedTo: user._id, status: { $in: ["open", "in-progress"] },
      }, { assignedTo: req.user.userId });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── GET /api/users/stats ──────────────────────────────────────────
router.get("/stats", protect, roleCheck("admin"), async (req, res) => {
  try {
    const companyId = new mongoose.Types.ObjectId(req.user.companyId);

    const [
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      ticketsByCategory,
      agentCount,
      recentTickets,
    ] = await Promise.all([
      Ticket.countDocuments({ companyId }),
      Ticket.countDocuments({ companyId, status: "open" }),
      Ticket.countDocuments({ companyId, status: "in-progress" }),
      Ticket.countDocuments({ companyId, status: "resolved" }),
      Ticket.aggregate([
        { $match: { companyId } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      User.countDocuments({ companyId, role: "agent", isActive: true }),
      Ticket.countDocuments({
        companyId,
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
    ]);

    const company = await Company.findById(companyId);
    res.json({
      aiEnabled: company.settings.aiEnabled,
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      ticketsByCategory,
      agentCount,
      recentTickets,
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ message: error.message });
  }
});

// ── GET /api/users/faqs ───────────────────────────────────────────
router.get("/faqs", protect, async (req, res) => {
  try {
    const company = await Company.findById(req.user.companyId).select(
      "settings.faqList",
    );
    res.json(company?.settings?.faqList || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── POST /api/users/faqs ──────────────────────────────────────────
router.post("/faqs", protect, roleCheck("admin"), async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question?.trim() || !answer?.trim()) {
      return res
        .status(400)
        .json({ message: "Question and answer are required." });
    }

    const company = await Company.findByIdAndUpdate(
      req.user.companyId,
      {
        $push: {
          "settings.faqList": {
            question: question.trim(),
            answer: answer.trim(),
          },
        },
      },
      { returnDocument: "after", runValidators: true },
    );

    res.json(company.settings.faqList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── DELETE /api/users/faqs/:index ────────────────────────────────
router.delete("/faqs/:index", protect, roleCheck("admin"), async (req, res) => {
  try {
    const index = Number(req.params.index);
    const company = await Company.findById(req.user.companyId);

    if (!company || !Number.isInteger(index) || index < 0 || index >= company.settings.faqList.length) {
      return res.status(400).json({ message: "Invalid FAQ index" });
    }

    company.settings.faqList.splice(index, 1);
    await company.save();

    res.json(company.settings.faqList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/settings/ai", protect, roleCheck("admin"), async (req, res) => {
  const { aiEnabled } = req.body;
  if (typeof aiEnabled !== "boolean") return res.sendStatus(400);
  await Company.updateOne({ _id: req.user.companyId }, { "settings.aiEnabled": aiEnabled });
  res.json({ aiEnabled });
});

export default router;
