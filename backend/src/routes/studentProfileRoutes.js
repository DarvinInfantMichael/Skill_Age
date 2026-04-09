const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const multer = require("multer");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
const {
  getMyProfile,
  updateBasicInfo,
  uploadAvatar,
  uploadResume,
  addOrUpdateSemester,
  addSkill,
  deleteSkill,
  addProject,
  deleteProject,
  addInternship,
  deleteInternship,
  addActivity,
  deleteActivity,
  addHackathon,
  deleteHackathon,
  addPublication,
  deletePublication,
  addCertification,
  deleteCertification,
  updateCareerPreferences,
  getReadinessScore,
  getRoadmapProgress,
  updateRoadmapProgress,
  addJobApplication,
  updateJobApplication,
  deleteJobApplication,
  updatePlacementStatus,
  updateOnlineProfiles,
} = require("../controllers/studentProfileController");

// All routes require authentication and student role
router.use(protect);
router.use(authorize("student"));

// Profile management
router.get("/me", getMyProfile);
router.put("/basic", updateBasicInfo);
router.post("/upload-avatar", upload.single("avatar"), uploadAvatar);
router.post("/upload-resume", upload.single("resume"), uploadResume);

// Academic records
router.post("/semester", addOrUpdateSemester);

// Skills
router.post("/skill", addSkill);
router.delete("/skill/:id", deleteSkill);

// Projects
router.post("/project", addProject);
router.delete("/project/:id", deleteProject);

// Internships
router.post("/internship", addInternship);
router.delete("/internship/:id", deleteInternship);

// Activities
router.post("/activity", addActivity);
router.delete("/activity/:id", deleteActivity);

// Hackathons
router.post("/hackathon", addHackathon);
router.delete("/hackathon/:id", deleteHackathon);

// Publications
router.post("/publication", addPublication);
router.delete("/publication/:id", deletePublication);

// Certifications
router.post("/certification", addCertification);
router.delete("/certification/:id", deleteCertification);

// Career preferences
router.put("/career-preferences", updateCareerPreferences);

// Placement readiness
router.get("/readiness-score", getReadinessScore);

// Roadmap progress
router.get("/roadmap-progress", getRoadmapProgress);
router.put("/roadmap-progress", updateRoadmapProgress);

// Job applications & placement status
router.post("/job-application", addJobApplication);
router.put("/job-application/:id", updateJobApplication);
router.delete("/job-application/:id", deleteJobApplication);
router.put("/placement-status", updatePlacementStatus);

// Online / coding-practice profile links
router.put("/online-profiles", updateOnlineProfiles);

module.exports = router;
