const express = require("express");
const router = express.Router();
const {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");
const { protect } = require("../middleware/auth");
const Department = require("../models/Department");

router.use(protect);

// Get departments by institution (for recruiter campus drive form)
router.get("/by-institution/:institutionId", async (req, res) => {
  try {
    const depts = await Department.find({
      institution: req.params.institutionId,
      status: "active",
    }).select("_id name code");
    res.json({ success: true, data: depts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.route("/").get(getDepartments).post(createDepartment);

router
  .route("/:id")
  .get(getDepartment)
  .put(updateDepartment)
  .delete(deleteDepartment);

module.exports = router;
