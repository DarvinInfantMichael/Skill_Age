const express = require('express');
const router = express.Router();
const {
  getCourses, getCourse, createCourse, updateCourse, deleteCourse, enrollStudent
} = require('../controllers/courseController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getCourses)
  .post(createCourse);

router.route('/:id')
  .get(getCourse)
  .put(updateCourse)
  .delete(deleteCourse);

router.post('/:id/enroll', enrollStudent);

module.exports = router;
