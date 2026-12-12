import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

// Routes import
import authRoutes from "./routes/auth.js";
import ticketRoutes from "./routes/tickets.js";
import messageRoutes from "./routes/messages.js";
import userRoutes from "./routes/users.js";
import aiRoutes from "./routes/ai.js";

// Load environment variables before app setup.
dotenv.config();

// Connect database.
connectDB();

const app = express();

// Security middleware.
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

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
  skip: (req) => Boolean(req.headers.authorization),
  message: { message: "Too many requests. Please try again shortly." },
});
app.use("/api/", limiter);

// ── Routes ──────────────────────────────────────────────────────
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
app.listen(PORT, () => {
  console.log(`🚀 Server: http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
});
