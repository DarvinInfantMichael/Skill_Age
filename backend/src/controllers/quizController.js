const Quiz = require("../models/Quiz");
const Course = require("../models/Course");

// Get all quizzes (faculty sees own, students see published for enrolled courses)
exports.getQuizzes = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "faculty") {
      query.faculty = req.user._id;
    } else if (req.user.role === "student") {
      const enrolledCourses = await Course.find({
        institution: req.user.institution,
        students: req.user._id,
      }).select("_id");
      query.course = { $in: enrolledCourses.map((c) => c._id) };
      query.isPublished = true;
      query.institution = req.user.institution;
    } else {
      query.institution = req.user.institution;
    }

    const quizzes = await Quiz.find(query)
      .populate("course", "name code")
      .populate("faculty", "firstName lastName")
      .select("-questions.correctAnswer -questions.explanation -attempts.answers")
      .sort("-createdAt");

    res.json({ count: quizzes.length, data: quizzes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single quiz (with questions, no answers for students)
exports.getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate("course", "name code")
      .populate("faculty", "firstName lastName");

    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    // Students don't see correct answers
    if (req.user.role === "student") {
      const sanitized = quiz.toObject();
      sanitized.questions = sanitized.questions.map(({ correctAnswer, explanation, ...q }) => q);
      // Check if student already attempted
      const attempt = quiz.attempts.find((a) => a.student.toString() === req.user._id.toString());
      sanitized.myAttempt = attempt || null;
      sanitized.attempts = undefined;
      return res.json(sanitized);
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create quiz (faculty)
exports.createQuiz = async (req, res) => {
  try {
    if (!["faculty", "superadmin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Not authorized" });
    }
    req.body.faculty = req.user._id;
    req.body.institution = req.user.institution;
    const quiz = await Quiz.create(req.body);
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update quiz
exports.updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (req.user.role === "faculty" && quiz.faculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete quiz
exports.deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (req.user.role === "faculty" && quiz.faculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    await quiz.deleteOne();
    res.json({ message: "Quiz deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit quiz attempt (student)
exports.submitAttempt = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can submit quiz attempts" });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (!quiz.isPublished) return res.status(400).json({ message: "Quiz is not published" });

    // Check if already attempted
    const existing = quiz.attempts.find((a) => a.student.toString() === req.user._id.toString());
    if (existing) return res.status(400).json({ message: "You have already attempted this quiz" });

    const { answers, timeTaken } = req.body;
    if (!Array.isArray(answers)) return res.status(400).json({ message: "answers must be an array" });

    // Calculate score
    let correct = 0;
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) correct++;
    });

    const score = correct;
    const percentage = quiz.questions.length > 0 ? Math.round((correct / quiz.questions.length) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    quiz.attempts.push({
      student: req.user._id,
      answers,
      score,
      percentage,
      passed,
      timeTaken: timeTaken || 0,
      submittedAt: new Date(),
    });

    await quiz.save();

    // Return result with correct answers
    const result = {
      score,
      percentage,
      passed,
      total: quiz.questions.length,
      correctAnswers: quiz.questions.map((q) => q.correctAnswer),
      explanations: quiz.questions.map((q) => q.explanation || ""),
    };

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get quiz results for faculty
exports.getQuizResults = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate("attempts.student", "firstName lastName email studentId");
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (req.user.role === "faculty" && quiz.faculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    res.json({ success: true, data: quiz.attempts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
