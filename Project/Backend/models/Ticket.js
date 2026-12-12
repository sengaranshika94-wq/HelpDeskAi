import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true, // Query fast karna ke liye
    },
    customerName: {
      type: String,
      required: [true, "Customer naam zaroori hai"],
      trim: true,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    subject: {
      type: String,
      required: [true, "Subject zaroori hai"],
      trim: true,
      maxlength: [200, "Subject 200 characters se chhota ho"],
    },
    category: {
      type: String,
      enum: ["Billing", "Shipping", "Technical", "Complaint", "General"],
      default: "General",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "in-progress", "resolved", "closed"],
      default: "open",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    guestToken: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

// Keep common ticket list queries fast.
ticketSchema.index({ companyId: 1, status: 1, createdAt: -1 });
ticketSchema.index({ companyId: 1, guestToken: 1 });

export default mongoose.model("Ticket", ticketSchema);
