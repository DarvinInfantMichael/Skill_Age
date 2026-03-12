const express = require("express");
const router = express.Router();
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getStudents,
  getFaculty,
  getStudentProfileDetails,
} = require("../controllers/userController");
const { protect, authorize } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// Special routes for students and faculty
router.get(
  "/students",
  authorize("institutionadmin", "faculty", "placement_officer"),
  getStudents,
);
router.get(
  "/students/:id/profile",
  authorize("institutionadmin", "faculty", "placement_officer"),
  getStudentProfileDetails,
);
router.get("/faculty", authorize("institutionadmin"), getFaculty);

// CRUD routes
router
  .route("/")
  .get(authorize("superadmin", "institutionadmin"), getUsers)
  .post(authorize("superadmin", "institutionadmin"), createUser);

router
  .route("/:id")
  .get(getUser)
  .put(authorize("superadmin", "institutionadmin"), updateUser)
  .delete(authorize("superadmin", "institutionadmin"), deleteUser);

module.exports = router;
