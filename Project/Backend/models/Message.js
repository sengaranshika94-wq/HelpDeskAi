import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    attachment: { name: String, data: String },
    sourceId: { type: String, unique: true, sparse: true },
    jobAt: { type: Date, index: true },
    attempts: { type: Number, default: 0 },
    delivery: String,
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    sender: {
      type: String,
      enum: ["customer", "agent", "ai"],
      required: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Message content zaroori hai"],
      maxlength: [5000, "Message 5000 characters se chhota ho"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Message", messageSchema);
