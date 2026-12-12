import express from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import protect from "../middleware/auth.js";
import { emailReady, sendEmail } from "../services/channels.js";

const router = express.Router();
const digest = (token) => crypto.createHash("sha256").update(token).digest("hex");
const limit = rateLimit({ windowMs: 15 * 60000, limit: 10 });

async function issue(user, purpose) {
  const token = crypto.randomBytes(32).toString("hex");
  const hash = purpose + "Hash";
  const until = purpose + "Until";
  await User.updateOne({ _id: user._id }, {
    [hash]: digest(token), [until]: new Date(Date.now() + 30 * 60000),
  });
  const url = new URL("/account", process.env.CLIENT_URL || "http://localhost:5173");
  url.hash = new URLSearchParams({ purpose, token }).toString();
  const action = purpose === "verify" ? "Verify your email" : "Reset your password";
  await sendEmail(user.email, "HelpDesk • " + action, action + " within 30 minutes.\n" + url.href);
}

router.post("/forgot", limit, async (req, res) => {
  if (!emailReady()) return res.status(503).json({ message: "Email is not configured." });
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = await User.findOne({ email, isActive: true });
  if (user) await issue(user, "reset").catch(() => console.warn("Reset email delivery failed"));
  res.json({ message: "If the account exists, check your inbox." });
});

router.post("/verify", limit, protect, async (req, res) => {
  if (!emailReady()) return res.status(503).json({ message: "Email is not configured." });
  const user = await User.findById(req.user.userId);
  if (!user.verified) await issue(user, "verify");
  res.json({ message: user.verified ? "Already verified." : "Check your inbox for a verification link." });
});

router.post("/confirm", limit, async (req, res) => {
  const { purpose, token, password } = req.body;
  if (!["reset", "verify"].includes(purpose) || typeof token !== "string") return res.sendStatus(400);
  const hash = purpose + "Hash";
  const until = purpose + "Until";
  const update = { $unset: { [hash]: 1, [until]: 1 }, $set: { verified: true } };
  if (purpose === "reset") {
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Use at least eight characters." });
    }
    update.$set.password = await bcrypt.hash(password, 12);
    update.$inc = { sessionVersion: 1 };
  }
  const user = await User.findOneAndUpdate({
    [hash]: digest(token), [until]: { $gt: new Date() }, isActive: true,
  }, update);
  if (!user) return res.status(400).json({ message: "Link expired or already used." });
  res.json({ message: purpose === "verify" ? "Email verified." : "Password updated. Please sign in." });
});

export default router;
