import mongoose from "mongoose";

const postItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    imageUrl: { type: String, required: true },
    category: { type: String, required: true },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [postItemSchema], // snapshot, not a live reference — see Phase 18 notes
    caption: { type: String, default: "", maxlength: 280 },
    styleNote: { type: String, default: "" }, // carried over from the outfit generator, if shared from there
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    challenge: { type: mongoose.Schema.Types.ObjectId, ref: "Challenge", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);