const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  // Student endpoints
  getActiveDrives,
  getDriveDetails,
  applyToDrive,
  getMyApplications,
  withdrawApplication,
  submitReview,
  submitExperience,
  markReviewHelpful,
  markExperienceHelpful,
  
  // Institution endpoints
  createDrive,
  updateDrive,
  getDriveApplications,
  updateApplicationStatus,
  getInstitutionDrives
} = require('../controllers/placementDriveController');

// Public/Student routes
router.get('/drives', protect, getActiveDrives);
router.get('/drives/:id', protect, getDriveDetails);
router.post('/drives/:id/apply', protect, authorize('student'), applyToDrive);
router.get('/my-applications', protect, authorize('student'), getMyApplications);
router.put('/applications/:id/withdraw', protect, authorize('student'), withdrawApplication);
router.post('/drives/:id/review', protect, authorize('student'), submitReview);
router.post('/drives/:id/experience', protect, authorize('student'), submitExperience);
router.put('/reviews/:id/helpful', protect, markReviewHelpful);
router.put('/experiences/:id/helpful', protect, markExperienceHelpful);

// Institution/Placement Cell routes
router.post('/drives', protect, authorize('institutionadmin', 'faculty'), createDrive);
router.put('/drives/:id', protect, authorize('institutionadmin', 'faculty'), updateDrive);
router.get('/drives/:id/applications', protect, authorize('institutionadmin', 'faculty'), getDriveApplications);
router.put('/applications/:id/status', protect, authorize('institutionadmin', 'faculty'), updateApplicationStatus);
router.get('/institution/drives', protect, authorize('institutionadmin', 'faculty'), getInstitutionDrives);

module.exports = router;
