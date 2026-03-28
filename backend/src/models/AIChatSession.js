const mongoose = require("mongoose");

const aiChatSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      default: "New Conversation",
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // This field will act as a TTL index
    },
    isCurrent: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

aiChatSessionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("AIChatSession", aiChatSessionSchema);
