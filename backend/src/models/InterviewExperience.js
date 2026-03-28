const mongoose = require("mongoose");

// Interview Experience Schema
const interviewExperienceSchema = new mongoose.Schema(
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

    // Interview Details
    jobRole: String,
    interviewDate: Date,
    location: String,
    mode: { type: String, enum: ["On-site", "Virtual", "Hybrid"] },

    // Process Overview
    applicationProcess: String, // How they applied
    overallDifficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard", "Very Hard"],
    },
    overallExperience: {
      type: String,
      enum: ["Positive", "Neutral", "Negative"],
    },
    duration: String, // Total process duration

    // Interview Rounds
    rounds: [
      {
        roundNumber: Number,
        roundName: String, // e.g., "Aptitude Test", "Technical Round 1", "HR Round"
        roundType: {
          type: String,
          enum: [
            "Aptitude",
            "Technical",
            "Coding",
            "HR",
            "Group Discussion",
            "Case Study",
            "Other",
          ],
        },
        difficulty: {
          type: String,
          enum: ["Easy", "Medium", "Hard"],
        },
        duration: String,
        description: String,

        // Questions Asked
        questions: [
          {
            question: String,
            topic: String, // e.g., "Data Structures", "System Design", "Arrays"
            difficulty: String,
            answer: String, // Optional: How they answered
          },
        ],

        // Tips for this round
        tips: String,
      },
    ],

    // Overall Questions (for backward compatibility or general questions)
    questionsAsked: [
      {
        question: { type: String, required: true },
        category: String, // Technical, HR, Behavioral, etc.
        topic: String, // Specific topic like "Arrays", "OOP", etc.
        difficulty: {
          type: String,
          enum: ["Easy", "Medium", "Hard"],
        },
        answer: String, // How the student answered or expected answer
      },
    ],

    // Skills Tested
    skillsTested: [String],
    topicsAsked: [String],

    // Outcome
    result: {
      type: String,
      enum: ["Selected", "Rejected", "Waiting", "Withdrew"],
    },
    offerReceived: Boolean,

    // Preparation Tips
    preparationTips: String,
    resourcesUsed: [String],

    // Additional Info
    anonymous: { type: Boolean, default: false },

    // Helpfulness
    helpfulCount: { type: Number, default: 0 },
    notHelpfulCount: { type: Number, default: 0 },

    // Moderation
    verified: { type: Boolean, default: false },
    flagged: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

// Indexes
interviewExperienceSchema.index({ placementDrive: 1 });
interviewExperienceSchema.index({ companyName: 1 });
interviewExperienceSchema.index({ student: 1 });
interviewExperienceSchema.index({ "questionsAsked.topic": 1 });

module.exports = mongoose.model(
  "InterviewExperience",
  interviewExperienceSchema,
);
