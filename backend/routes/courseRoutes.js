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
  moveLesson,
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

const https = require('https');
const http = require('http');
const cloudinary = require('../config/cloudinary');

// Extract { resourceType, publicId } from a Cloudinary upload URL
function parseCloudinaryUrl(url) {
  const match = url.match(/res\.cloudinary\.com\/[^/]+\/(raw|image|video)\/upload\/(?:v\d+\/)?(.+)$/);
  if (!match) return null;
  return {
    resourceType: match[1],
    publicId: decodeURIComponent(match[2].split('?')[0]),
  };
}

function streamUrl(targetUrl, res, onFailStatus, redirectsLeft = 3) {
  const client = targetUrl.startsWith('https') ? https : http;
  client.get(targetUrl, (proxyRes) => {
    if ([301, 302, 307, 308].includes(proxyRes.statusCode) && proxyRes.headers.location && redirectsLeft > 0) {
      proxyRes.resume();
      return streamUrl(proxyRes.headers.location, res, onFailStatus, redirectsLeft - 1);
    }
    if (proxyRes.statusCode >= 400) {
      proxyRes.resume();
      return onFailStatus(proxyRes.statusCode);
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="document.pdf"');
    proxyRes.pipe(res);
  }).on('error', (err) => {
    console.error('PDF proxy error:', err);
    if (!res.headersSent) res.status(500).send('Error streaming PDF');
  });
}

// Helper to stream PDF inline with correct Content-Type: application/pdf
// Falls back to signed Cloudinary API download URL if Cloudinary blocks public PDF delivery (401/403)
router.get('/proxy/pdf', (req, res) => {
  const fileUrl = req.query.url;
  if (!fileUrl) {
    return res.status(400).send('URL query parameter is required');
  }

  try {
    streamUrl(fileUrl, res, (statusCode) => {
      const parsed = parseCloudinaryUrl(fileUrl);
      if (parsed && (statusCode === 401 || statusCode === 403)) {
        const signedDownloadUrl = cloudinary.utils.private_download_url(
          parsed.publicId,
          '',
          { resource_type: parsed.resourceType, type: 'upload' }
        );
        return streamUrl(signedDownloadUrl, res, (errStatus) => {
          if (!res.headersSent) res.status(errStatus).send('Failed to fetch remote PDF');
        });
      }
      if (!res.headersSent) res.status(statusCode).send('Failed to fetch remote PDF');
    });
  } catch (err) {
    console.error('PDF proxy exception:', err);
    if (!res.headersSent) res.status(500).send('Invalid PDF URL');
  }
});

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
router.put('/:courseId/modules/:moduleId/lessons/:lessonId/move', protect, authorizeRoles('admin'), moveLesson);
router.put('/:courseId/modules/:moduleId/lessons/:lessonId', protect, authorizeRoles('admin'), updateLesson);
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId', protect, authorizeRoles('admin'), deleteLesson);

module.exports = router;
