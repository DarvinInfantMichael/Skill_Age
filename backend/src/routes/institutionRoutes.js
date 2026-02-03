const express = require('express');
const router = express.Router();
const {
  getInstitutions,
  getInstitution,
  createInstitution,
  updateInstitution,
  deleteInstitution
} = require('../controllers/institutionController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and super admin role
router.use(protect);
router.use(authorize('superadmin'));

router.route('/')
  .get(getInstitutions)
  .post(createInstitution);

router.route('/:id')
  .get(getInstitution)
  .put(updateInstitution)
  .delete(deleteInstitution);

module.exports = router;
