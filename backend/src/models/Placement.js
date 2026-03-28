const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    institution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    salary: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ["full-time", "internship", "contract"],
      default: "full-time",
    },
    status: {
      type: String,
      enum: [
        "upcoming",
        "applied",
        "shortlisted",
        "interview",
        "selected",
        "rejected",
        "open",
      ],
      default: "open",
    },
    applicationDeadline: {
      type: Date,
    },
    driveDate: {
      type: Date,
    },
    description: {
      type: String,
      trim: true,
    },
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Placement", placementSchema);
