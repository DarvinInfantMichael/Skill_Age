const mongoose = require("mongoose");

// Company Review Schema (Glassdoor-like)
const companyReviewSchema = new mongoose.Schema(
  {
    placementDrive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlacementDrive",
      required: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },

    // Ratings (1-5 scale)
    ratings: {
      overall: { type: Number, min: 1, max: 5, required: true },
      workCulture: { type: Number, min: 1, max: 5 },
      compensation: { type: Number, min: 1, max: 5 },
      careerGrowth: { type: Number, min: 1, max: 5 },
      workLifeBalance: { type: Number, min: 1, max: 5 },
      interviewExperience: { type: Number, min: 1, max: 5 },
    },

    // Review Content
    title: String,
    pros: String,
    cons: String,
    advice: String, // Advice for future candidates

    // Verification
    isVerified: { type: Boolean, default: false }, // Verified by placement cell
    attended: { type: Boolean, default: true }, // Actually attended the interview

    // Outcome
    gotOffer: Boolean,
    accepted: Boolean,

    // Helpfulness (like Glassdoor)
    helpfulCount: { type: Number, default: 0 },
    notHelpfulCount: { type: Number, default: 0 },

    // Moderation
    flagged: { type: Boolean, default: false },
    flagReason: String,
    visible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

// Indexes
companyReviewSchema.index({ placementDrive: 1 });
companyReviewSchema.index({ companyName: 1 });
companyReviewSchema.index({ student: 1 });
companyReviewSchema.index({ "ratings.overall": -1 });

module.exports = mongoose.model("CompanyReview", companyReviewSchema);
