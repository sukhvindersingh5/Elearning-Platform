const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const {
  enrollInCourse,
  getMyEnrollments,
  getEnrollmentByCourse,
  toggleLessonComplete,
} = require('../controllers/enrollmentController');

router.get('/my', protect, authorizeRoles('student'), getMyEnrollments);
router.get('/course/:courseId', protect, authorizeRoles('student'), getEnrollmentByCourse);
router.post('/:courseId', protect, authorizeRoles('student'), enrollInCourse);
router.post('/:courseId/lessons/:lessonId/toggle', protect, authorizeRoles('student'), toggleLessonComplete);

module.exports = router;
