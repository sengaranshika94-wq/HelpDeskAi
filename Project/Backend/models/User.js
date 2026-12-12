import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    verified: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
    verifyHash: { type: String, select: false },
    verifyUntil: { type: Date, select: false },
    resetHash: { type: String, select: false },
    resetUntil: { type: Date, select: false },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Naam zaroori hai"],
      trim: true,
      maxlength: [50, "Naam 50 characters se chhota ho"],
    },
    email: {
      type: String,
      required: [true, "Email zaroori hai"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["admin", "agent"],
      default: "agent",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    ticketCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Password ko response mein mat bhejo
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

export default mongoose.model("User", userSchema);
