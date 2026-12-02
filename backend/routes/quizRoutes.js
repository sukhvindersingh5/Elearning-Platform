const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const {
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getQuizByModuleAdmin,
  getCourseQuizModules,
  getQuizByModuleStudent,
  submitQuizAttempt,
} = require('../controllers/quizController');

// Admin quiz management
router.post('/', protect, authorizeRoles('admin'), createQuiz);
router.put('/:id', protect, authorizeRoles('admin'), updateQuiz);
router.delete('/:id', protect, authorizeRoles('admin'), deleteQuiz);
router.get('/admin/module/:moduleId', protect, authorizeRoles('admin'), getQuizByModuleAdmin);

// Student quiz interaction
router.get('/course/:courseId', protect, authorizeRoles('student'), getCourseQuizModules);
router.get('/module/:moduleId', protect, authorizeRoles('student'), getQuizByModuleStudent);
router.post('/:id/submit', protect, authorizeRoles('student'), submitQuizAttempt);

module.exports = router;
