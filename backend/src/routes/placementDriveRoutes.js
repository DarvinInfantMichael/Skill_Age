const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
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
  updateApplicationRounds,
  getInstitutionDrives,
  sendCompanyMail,
  getCompanyMailHistory,
  getCampusDriveRequests,
  reviewCampusDriveRequest,
} = require("../controllers/placementDriveController");

// Public/Student routes
router.get("/drives", protect, getActiveDrives);
router.get("/drives/:id", protect, getDriveDetails);
router.post("/drives/:id/apply", protect, authorize("student"), applyToDrive);
router.get(
  "/my-applications",
  protect,
  authorize("student"),
  getMyApplications,
);
router.put(
  "/applications/:id/withdraw",
  protect,
  authorize("student"),
  withdrawApplication,
);
router.post("/drives/:id/review", protect, authorize("student"), submitReview);
router.post(
  "/drives/:id/experience",
  protect,
  authorize("student"),
  submitExperience,
);
router.put("/reviews/:id/helpful", protect, markReviewHelpful);
router.put("/experiences/:id/helpful", protect, markExperienceHelpful);

// Institution/Placement Cell routes
router.post(
  "/drives",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  createDrive,
);
router.put(
  "/drives/:id",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  updateDrive,
);
router.get(
  "/drives/:id/applications",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  getDriveApplications,
);
router.put(
  "/applications/:id/status",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  updateApplicationStatus,
);
router.put(
  "/applications/:id/rounds",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  updateApplicationRounds,
);
router.get(
  "/institution/drives",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  getInstitutionDrives,
);

// Campus drive request routes (recruiter → placement officer approval)
router.get(
  "/campus-requests",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  getCampusDriveRequests,
);

router.put(
  "/campus-requests/:id/review",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  reviewCampusDriveRequest,
);

router.get(
  "/companies/:companyName/mails",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  getCompanyMailHistory,
);

router.post(
  "/companies/:companyName/mails/send",
  protect,
  authorize("institutionadmin", "faculty", "placement_officer"),
  sendCompanyMail,
);

module.exports = router;
