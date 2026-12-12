import { Router } from "express";
import protect from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";
import Ticket from "../models/Ticket.js";
import Company from "../models/Company.js";
import { notify } from "../services/live.js";

const router = Router();

router.post("/rating/:id", async (req, res) => {
  const { guestToken, rating } = req.body;
  if (typeof guestToken !== "string" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.sendStatus(400);
  }
  const ticket = await Ticket.findOneAndUpdate({
    _id: req.params.id, guestToken, status: { $in: ["closed", "resolved"] }, rating: null,
  }, { rating });
  if (!ticket) return res.status(409).json({ message: "Rating unavailable or already submitted." });
  notify(ticket);
  res.json({ rating });
});

router.use(protect, roleCheck("admin"));
router.get("/", async (req, res) => {
  const company = await Company.findById(req.user.companyId);
  const [summary] = await Ticket.aggregate([
    { $match: { companyId: company._id } },
    { $facet: {
      totals: [{ $group: {
        _id: null, rating: { $avg: "$rating" },
        responses: { $sum: { $cond: ["$rating", 1, 0] } },
        escalations: { $sum: { $cond: ["$escalatedAt", 1, 0] } },
        negative: { $sum: { $cond: [{ $eq: ["$sentiment", "negative"] }, 1, 0] } },
        responseMs: { $avg: { $subtract: ["$firstReplyAt", "$createdAt"] } },
        resolutionMs: { $avg: { $subtract: ["$resolvedAt", "$createdAt"] } },
      } }],
      team: [
        { $match: { firstResponder: { $ne: null } } },
        { $group: { _id: "$firstResponder", count: { $sum: 1 },
          rating: { $avg: "$rating" }, responseMs: { $avg: { $subtract: ["$firstReplyAt", "$createdAt"] } } } },
      ],
    } },
  ]);
  res.json({
    ...summary.totals[0], team: summary.team, slaMinutes: company.slaMinutes,
    articles: company.articles.map(({ _id, title }) => ({ _id, title })),
  });
});

router.patch("/sla", async (req, res) => {
  const minutes = req.body.minutes;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 43200) return res.sendStatus(400);
  await Company.updateOne({ _id: req.user.companyId }, { slaMinutes: minutes });
  res.json({ minutes });
});

router.post("/articles", async (req, res) => {
  const { title, text } = req.body;
  if (typeof title !== "string" || !title.trim() || title.length > 200 ||
      typeof text !== "string" || !text.trim() || text.length > 100000 || text.includes("\0")) {
    return res.status(400).json({ message: "Choose a nonempty text or Markdown file up to 100,000 characters." });
  }
  const result = await Company.updateOne({ _id: req.user.companyId, "articles.24": { $exists: false } },
    { $push: { articles: { title, text } } });
  if (!result.modifiedCount) return res.status(409).json({ message: "Limit of 25 documents reached." });
  res.sendStatus(201);
});

router.delete("/articles/:id", async (req, res) => {
  await Company.updateOne({ _id: req.user.companyId }, { $pull: { articles: { _id: req.params.id } } });
  res.sendStatus(204);
});
export default router;
