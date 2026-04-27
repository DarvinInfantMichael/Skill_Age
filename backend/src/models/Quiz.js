const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: Number, required: true }, // index into options
  explanation: { type: String },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
  topic: { type: String },
});

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    institution: { type: mongoose.Schema.Types.ObjectId, ref: "Institution", required: true },
    questions: [questionSchema],
    timeLimit: { type: Number, default: 30 }, // minutes
    passingScore: { type: Number, default: 60 }, // percentage
    isPublished: { type: Boolean, default: false },
    attempts: [
      {
        student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        answers: [{ type: Number }], // selected option indices
        score: { type: Number },
        percentage: { type: Number },
        passed: { type: Boolean },
        timeTaken: { type: Number }, // seconds
        submittedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
