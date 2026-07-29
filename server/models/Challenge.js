import mongoose from "mongoose";

const challengeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    theme: { type: String, default: "" }, // short tag, e.g. "Monsoon", "Formal"
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    endsAt: { type: Date, default: null }, // null = open-ended
  },
  { timestamps: true }
);

export default mongoose.model("Challenge", challengeSchema);