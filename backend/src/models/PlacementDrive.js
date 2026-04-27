const mongoose = require("mongoose");

// Placement Drive Schema
const placementDriveSchema = new mongoose.Schema(
  {
    institution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
    },

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    type: {
      type: String,
      enum: ["Campus", "External"],
      default: "Campus",
    },

    // Visibility: "campus" = only students of the linked institution see it
    //             "public"  = all students on the platform can see it
    visibility: {
      type: String,
      enum: ["campus", "public"],
      default: "campus",
    },

    // For recruiter-initiated campus drives: approval workflow
    // "not_required" = placement-officer-created drives (auto approved)
    // "pending"      = recruiter submitted, awaiting placement officer approval
    // "approved"     = placement officer approved, visible to students
    // "rejected"     = placement officer rejected
    approvalStatus: {
      type: String,
      enum: ["not_required", "pending", "approved", "rejected"],
      default: "not_required",
    },

    approvalNote: String, // Rejection reason or approval note from placement officer

    // Departments that can see this drive (empty = all departments)
    targetDepartments: [String],

    // For External jobs: "Job" or "Internship" category label
    category: {
      type: String,
      enum: ["Job", "Internship", "Campus Drive"],
      default: "Campus Drive",
    },

    // Company Information
    companyName: {
      type: String,
      required: true,
    },
    companyLogo: String,
    companyWebsite: String,
    companySize: String, // e.g., "100-500", "1000+"
    industry: String, // e.g., "IT", "Finance", "Consulting"
    companyDescription: String,

    // Job Details
    jobTitle: {
      type: String,
      required: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Internship", "Contract", "Part-time"],
      default: "Full-time",
    },

    // Eligibility
    eligibilityCriteria: {
      minCGPA: { type: Number, default: 0 },
      allowedBranches: [String], // e.g., ["CSE", "IT", "ECE"]
      allowedBatches: [String], // e.g., ["2024", "2025"]
      maxBacklogs: { type: Number, default: 0 },
      skills: [String], // Required skills
    },

    // Compensation
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: "INR" },
    },
    stipend: Number, // For internships

    // Location & Work Mode
    locations: [String],
    workMode: {
      type: String,
      enum: ["On-site", "Remote", "Hybrid"],
    },

    // Important Dates
    applicationDeadline: {
      type: Date,
      required: true,
    },
    driveDate: Date, // Actual interview/assessment date

    // Selection Process
    selectionRounds: [
      {
        name: String, // e.g., "Aptitude Test", "Technical Round 1"
        description: String,
        duration: String,
      },
    ],

    // Documents Required
    requiredDocuments: [String], // e.g., ["Resume", "Grade Sheet", "ID Proof"]

    // Status
    status: {
      type: String,
      enum: ["Draft", "Active", "Closed", "Completed"],
      default: "Active",
    },

    // Statistics
    stats: {
      totalApplications: { type: Number, default: 0 },
      shortlisted: { type: Number, default: 0 },
      selected: { type: Number, default: 0 },
      averageRating: { type: Number, default: 0 },
      totalReviews: { type: Number, default: 0 },
    },

    // Additional Info
    benefits: [String],
    contactPerson: {
      name: String,
      email: String,
      phone: String,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for efficient querying
placementDriveSchema.index({ institution: 1, status: 1 });
placementDriveSchema.index({ companyName: 1 });
placementDriveSchema.index({ applicationDeadline: 1 });

module.exports = mongoose.model("PlacementDrive", placementDriveSchema);
