const express = require("express");
const router = express.Router();
const {
  getPlacements,
  getPlacement,
  createPlacement,
  updatePlacement,
  deletePlacement,
  applyPlacement,
} = require("../controllers/placementController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);
router.use(authorize("superadmin", "institutionadmin", "faculty"));

router.route("/").get(getPlacements).post(createPlacement);

router
  .route("/:id")
  .get(getPlacement)
  .put(updatePlacement)
  .delete(deletePlacement);

router.post("/:id/apply", applyPlacement);

module.exports = router;
