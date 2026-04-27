const express = require("express");
const router = express.Router();
const {
  getInstitutions,
  getInstitution,
  createInstitution,
  updateInstitution,
  deleteInstitution,
} = require("../controllers/institutionController");
const { protect, authorize } = require("../middleware/auth");
const Institution = require("../models/Institution");

// Public search endpoint for recruiters to find institutions
router.get("/search", protect, async (req, res) => {
  try {
    const { q } = req.query;
    const query = q
      ? { name: { $regex: q, $options: "i" }, status: "active" }
      : { status: "active" };
    const institutions = await Institution.find(query)
      .select("_id name code city")
      .limit(20);
    res.json({ success: true, data: institutions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// All routes below require authentication and super admin role
router.use(protect);
router.use(authorize("superadmin"));

router.route("/").get(getInstitutions).post(createInstitution);

router
  .route("/:id")
  .get(getInstitution)
  .put(updateInstitution)
  .delete(deleteInstitution);

module.exports = router;
