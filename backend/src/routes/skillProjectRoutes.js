const express = require('express');
const router = express.Router();
const {
  getSkills, createSkill, updateSkill, deleteSkill,
  getProjects, createProject, updateProject, deleteProject
} = require('../controllers/skillProjectController');
const { protect } = require('../middleware/auth');

router.use(protect);

// Skills routes
router.route('/skills')
  .get(getSkills)
  .post(createSkill);

router.route('/skills/:id')
  .put(updateSkill)
  .delete(deleteSkill);

// Projects routes
router.route('/projects')
  .get(getProjects)
  .post(createProject);

router.route('/projects/:id')
  .put(updateProject)
  .delete(deleteProject);

module.exports = router;
