const mongoose = require("mongoose");

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    companyLogo: String,
    website: String,
    industry: String,
    description: String,
    location: String,
    size: String, // e.g., '1-10', '11-50', etc.

    // Verification status
    isVerified: {
      type: Boolean,
      default: false,
    },

    // Contact info
    contactEmail: String,
    contactPhone: String,

    // Social links
    linkedinUrl: String,
    twitterUrl: String,
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("RecruiterProfile", recruiterProfileSchema);
