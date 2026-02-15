const express = require('express');
const router = express.Router();
const {
  getAssignments, getAssignment, createAssignment, updateAssignment, deleteAssignment,
  submitAssignment, gradeSubmission
} = require('../controllers/assignmentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAssignments)
  .post(createAssignment);

router.route('/:id')
  .get(getAssignment)
  .put(updateAssignment)
  .delete(deleteAssignment);

router.post('/:id/submit', submitAssignment);
router.put('/:id/submissions/:submissionId/grade', gradeSubmission);

module.exports = router;
