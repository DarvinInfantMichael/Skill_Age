const mongoose = require("mongoose");

const academicRecordSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    institution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
    },
    semester: {
      type: Number,
      required: true,
    },
    year: {
      type: String,
      trim: true,
    },
    subjects: [
      {
        name: { type: String, trim: true },
        code: { type: String, trim: true },
        grade: { type: String, trim: true },
        credits: { type: Number },
        score: { type: Number },
      },
    ],
    sgpa: {
      type: Number,
    },
    cgpa: {
      type: Number,
    },
    attendance: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["current", "completed"],
      default: "current",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("AcademicRecord", academicRecordSchema);
