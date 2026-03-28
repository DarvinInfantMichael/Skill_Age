const mongoose = require("mongoose");

// Application Schema
const applicationSchema = new mongoose.Schema(
  {
    placementDrive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlacementDrive",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Student Profile Snapshot (at time of application)
    profileSnapshot: {
      personalInfo: {
        firstName: String,
        lastName: String,
        email: String,
        phone: String,
        linkedinUrl: String,
        githubUrl: String,
        portfolioUrl: String,
      },
      academic: {
        cgpa: Number,
        attendance: Number,
        backlogs: Number,
        semesters: [],
      },
      skills: [],
      projects: [],
      internships: [],
      certifications: [],
      placementReadiness: {
        overallScore: Number,
        breakdown: {},
      },
    },

    // Application Details
    coverLetter: String,
    resumeUrl: String,

    // Status Tracking
    status: {
      type: String,
      enum: [
        "Applied",
        "Under Review",
        "Shortlisted",
        "Rejected",
        "Selected",
        "Withdrawn",
      ],
      default: "Applied",
    },

    // Interview Progress
    rounds: [
      {
        roundName: String,
        status: {
          type: String,
          enum: ["Pending", "Scheduled", "Completed", "Cleared", "Rejected"],
        },
        scheduledDate: Date,
        feedback: String,
        score: Number,
      },
    ],

    // Placement Cell Notes (visible only to placement cell)
    internalNotes: String,
    rating: Number, // Internal rating by placement cell

    // Final Outcome
    offerDetails: {
      offered: { type: Boolean, default: false },
      offerLetter: String,
      salary: Number,
      joiningDate: Date,
      accepted: Boolean,
    },

    // Timestamps
    appliedAt: { type: Date, default: Date.now },
    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  },
);

// Indexes
applicationSchema.index({ placementDrive: 1, student: 1 }, { unique: true }); // One application per student per drive
applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ placementDrive: 1, status: 1 });

// Update lastUpdated on save
applicationSchema.pre("save", function (next) {
  this.lastUpdated = new Date();
  next();
});

module.exports = mongoose.model("Application", applicationSchema);
