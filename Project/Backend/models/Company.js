import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    slaMinutes: { type: Number, default: 60, min: 1, max: 43200 },
    articles: [{ title: String, text: String }],
    name: {
      type: String,
      required: [true, "Company ka naam zaroori hai"],
      trim: true,
      maxlength: [100, "Naam 100 characters se chhota ho"],
    },
    email: {
      type: String,
      required: [true, "Email zaroori hai"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    plan: {
      type: String,
      enum: ["free", "pro"],
      default: "free",
    },
    settings: {
      aiEnabled: { type: Boolean, default: true },
      faqList: [
        {
          question: { type: String, required: true },
          answer: { type: String, required: true },
        },
      ],
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt auto-add
  },
);

export default mongoose.model("Company", companySchema);
