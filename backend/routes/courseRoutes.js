const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/upload');
const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  uploadThumbnail,
  addModule,
  updateModule,
  deleteModule,
  addLesson,
  uploadLessonFile,
  updateLesson,
  deleteLesson,
} = require('../controllers/courseController');

// Wraps a multer middleware so errors become clean JSON 400s instead of crashes
function withUpload(multerMiddleware) {
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (err) {
        console.error('Upload error:', err);
        return res.status(400).json({ message: err.message || 'File upload failed' });
      }
      next();
    });
  };
}

// ─── Course routes ─────────────────────────────────────────────────────────────
router.get('/', getAllCourses);
router.post('/', protect, authorizeRoles('admin'), createCourse);
router.get('/:id', getCourseById);
router.put('/:id', protect, authorizeRoles('admin'), updateCourse);
router.delete('/:id', protect, authorizeRoles('admin'), deleteCourse);
router.post('/:id/thumbnail', protect, authorizeRoles('admin'), withUpload(upload.single('thumbnail')), uploadThumbnail);

// ─── Module routes ─────────────────────────────────────────────────────────────
router.post('/:courseId/modules', protect, authorizeRoles('admin'), addModule);
router.put('/:courseId/modules/:moduleId', protect, authorizeRoles('admin'), updateModule);
router.delete('/:courseId/modules/:moduleId', protect, authorizeRoles('admin'), deleteModule);

// ─── Lesson routes ─────────────────────────────────────────────────────────────
router.post('/:courseId/modules/:moduleId/lessons', protect, authorizeRoles('admin'), addLesson);
router.post('/:courseId/modules/:moduleId/lessons/upload', protect, authorizeRoles('admin'), withUpload(upload.single('file')), uploadLessonFile);
router.put('/:courseId/modules/:moduleId/lessons/:lessonId', protect, authorizeRoles('admin'), updateLesson);
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId', protect, authorizeRoles('admin'), deleteLesson);

module.exports = router;
