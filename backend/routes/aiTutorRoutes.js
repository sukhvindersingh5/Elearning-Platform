const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const {
  indexCourseMaterials,
  getIndexStatus,
  getChatHistory,
  askAiTutor,
  clearChatHistory,
} = require('../controllers/aiTutorController');

router.post('/index/:courseId', protect, authorizeRoles('admin'), indexCourseMaterials);
router.get('/status/:courseId', protect, getIndexStatus);
router.get('/chat/:courseId', protect, getChatHistory);
router.post('/ask/:courseId', protect, askAiTutor);
router.delete('/chat/:courseId', protect, clearChatHistory);

module.exports = router;
