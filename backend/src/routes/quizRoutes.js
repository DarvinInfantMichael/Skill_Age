const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  getQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitAttempt,
  getQuizResults,
} = require("../controllers/quizController");

router.use(protect);

router.route("/").get(getQuizzes).post(createQuiz);
router.route("/:id").get(getQuiz).put(updateQuiz).delete(deleteQuiz);
router.post("/:id/submit", submitAttempt);
router.get("/:id/results", getQuizResults);

module.exports = router;
