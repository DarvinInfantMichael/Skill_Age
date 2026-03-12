const express = require("express");
const router = express.Router();
const {
  getAssignments,
  getAssignment,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  gradeSubmission,
} = require("../controllers/assignmentController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

router
  .route("/")
  .get(getAssignments)
  .post(authorize("faculty", "superadmin"), createAssignment);

router
  .route("/:id")
  .get(getAssignment)
  .put(authorize("faculty", "superadmin"), updateAssignment)
  .delete(authorize("faculty", "superadmin"), deleteAssignment);

router.post("/:id/submit", authorize("student"), submitAssignment);
router.put(
  "/:id/submissions/:submissionId/grade",
  authorize("faculty", "superadmin"),
  gradeSubmission,
);

module.exports = router;
