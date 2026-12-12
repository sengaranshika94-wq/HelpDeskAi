import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import "dotenv/config";
import { attachLive } from "./services/live.js";
import { startJobs } from "./services/jobs.js";
import account from "./routes/account.js";
import workspace from "./routes/workspace.js";
import inbound from "./routes/inbound.js";
import connectDB from "./config/db.js";

// Routes import
import authRoutes from "./routes/auth.js";
import ticketRoutes from "./routes/tickets.js";
import messageRoutes from "./routes/messages.js";
import userRoutes from "./routes/users.js";
import aiRoutes from "./routes/ai.js";

if (!process.env.JWT_SECRET?.trim() || !process.env.MONGO_URI?.trim()) {
  throw new Error("Set JWT_SECRET and MONGO_URI in the backend environment.");
}

// Connect database.
await connectDB();

const app = express();
// Count the hosting proxy when applying per-client request limits.
if (process.env.RENDER || process.env.RAILWAY_ENVIRONMENT || process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

// Security middleware.
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    exposedHeaders: ["X-Ticket-Status", "X-Has-More"],
  }),
);

app.use("/api/inbound", express.raw({ type: "application/json", limit: "1mb" }), inbound);
// JSON parser.
app.use(express.json({ limit: "10mb" }));

// Public shortcut links: backend-url/chat/:companyId -> frontend customer chat.
app.get("/places/:companyId", (req, res) => {
  const frontendBase = (
    process.env.CLIENT_URL || "http://localhost:5173"
  ).replace(/\/+$/, "");
  const safeCompanyId = encodeURIComponent(req.params.companyId);
  res.redirect(`${frontendBase}/chat/${safeCompanyId}`);
});

app.get("/chat/:companyId", (req, res) => {
  const frontendBase = (
    process.env.CLIENT_URL || "http://localhost:5173"
  ).replace(/\/+$/, "");
  const safeCompanyId = encodeURIComponent(req.params.companyId);
  res.redirect(`${frontendBase}/chat/${safeCompanyId}`);
});

// Rate limiter.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === "GET",
  message: { message: "Too many requests. Please try again shortly." },
});
app.use("/api/", limiter);
app.use("/api/", rateLimit({
  windowMs: 60_000,
  limit: 600,
  skip: (req) => req.method !== "GET",
}));

// ── Routes ──────────────────────────────────────────────────────
app.use("/api/account", account);
app.use("/api/workspace", workspace);
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "HelpdeskAI running ✅",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Server error. Please contact the admin." });
});

// ── Server Start ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
export const server = app.listen(PORT, () => {
  console.log(`HelpdeskAI listening on port ${server.address().port}`);
});

attachLive(server);
export const stopJobs = startJobs(server);
