const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

const {
  getRecruiterProfile,
  updateRecruiterProfile,
  postJob,
  getMyJobs,
  getJobApplicants,
  searchTalent,
  viewTalentProfile,
  updateApplicantStatus
} = require('../controllers/recruiterController');

router.use(protect);
router.use(authorize('recruiter'));

// Profile routes
router.route('/profile')
  .get(getRecruiterProfile)
  .post(updateRecruiterProfile);

// Job routes
router.route('/jobs')
  .get(getMyJobs)
  .post(postJob);

router.route('/jobs/:id/applicants')
  .get(getJobApplicants);

router.route('/applications/:id/status')
  .put(updateApplicantStatus);

// Talent pool routes
router.route('/talent')
  .get(searchTalent);

router.route('/talent/:id')
  .get(viewTalentProfile);

module.exports = router;
