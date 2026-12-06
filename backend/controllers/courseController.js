const Course = require('../models/Course');
const { hasCloudinary } = require('../config/upload');

// Helper: get the public URL from an uploaded file
// multer-storage-cloudinary sets req.file.path = secure_url
// Local disk storage sets req.file.path = absolute path; we convert to /uploads/<filename>
function getFileUrl(file) {
  if (hasCloudinary) return file.path; // Cloudinary secure_url
  return `/uploads/${file.filename}`;  // local static URL
}

// ─── Course CRUD ───────────────────────────────────────────────────────────────

// POST /api/courses  (admin only)
const createCourse = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    const course = await Course.create({
      title,
      description,
      createdBy: req.user._id,
    });
    res.status(201).json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating course', error: err.message });
  }
};

// GET /api/courses  (public)
const getAllCourses = async (req, res) => {
  try {
    const isAdmin = req.user && req.user.role === 'admin';
    const filter = isAdmin ? {} : { isPublished: true };
    const courses = await Course.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching courses', error: err.message });
  }
};

// GET /api/courses/:id  (public)
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('createdBy', 'name email');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching course', error: err.message });
  }
};

// PUT /api/courses/:id  (admin only)
const updateCourse = async (req, res) => {
  try {
    const { title, description, price, isPublished } = req.body;
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (price !== undefined) course.price = price;
    if (isPublished !== undefined) course.isPublished = isPublished;

    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating course', error: err.message });
  }
};

// DELETE /api/courses/:id  (admin only)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    await course.deleteOne();
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting course', error: err.message });
  }
};

// POST /api/courses/:id/thumbnail  (admin only, multer handled in route)
const uploadThumbnail = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    course.thumbnail = getFileUrl(req.file);
    await course.save();
    res.json({ thumbnail: course.thumbnail, course });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error uploading thumbnail', error: err.message });
  }
};

// ─── Module CRUD ───────────────────────────────────────────────────────────────

// POST /api/courses/:courseId/modules  (admin only)
const addModule = async (req, res) => {
  try {
    const { title, order } = req.body;
    if (!title) return res.status(400).json({ message: 'Module title is required' });

    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    course.modules.push({ title, order: order || 0 });
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error adding module', error: err.message });
  }
};

// PUT /api/courses/:courseId/modules/:moduleId  (admin only)
const updateModule = async (req, res) => {
  try {
    const { title, order } = req.body;
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found' });

    if (title !== undefined) mod.title = title;
    if (order !== undefined) mod.order = order;

    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating module', error: err.message });
  }
};

// DELETE /api/courses/:courseId/modules/:moduleId  (admin only)
const deleteModule = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found' });

    mod.deleteOne();
    await course.save();
    res.json({ message: 'Module deleted successfully', course });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting module', error: err.message });
  }
};

// ─── Lesson CRUD ──────────────────────────────────────────────────────────────

// POST /api/courses/:courseId/modules/:moduleId/lessons  (admin only)
const addLesson = async (req, res) => {
  try {
    const { title, type, content, duration, order, insertIndex } = req.body;
    if (!title || !type || !content) {
      return res.status(400).json({ message: 'title, type, and content are required' });
    }
    if (!['video', 'pdf', 'text'].includes(type)) {
      return res.status(400).json({ message: 'type must be video, pdf, or text' });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found' });

    const newLesson = { title, type, content, duration: duration || 0, order: order || 0 };
    const idx = insertIndex !== undefined && insertIndex !== null ? Number(insertIndex) : -1;

    if (Number.isInteger(idx) && idx >= 0 && idx <= mod.lessons.length) {
      mod.lessons.splice(idx, 0, newLesson);
    } else {
      mod.lessons.push(newLesson);
    }

    // Keep numeric order synchronized with array position
    mod.lessons.forEach((l, i) => {
      l.order = i;
    });

    await course.save();
    res.status(201).json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error adding lesson', error: err.message });
  }
};

// PUT /api/courses/:courseId/modules/:moduleId/lessons/:lessonId/move  (admin only)
const moveLesson = async (req, res) => {
  try {
    const { direction } = req.body; // 'up' | 'down'
    if (!['up', 'down'].includes(direction)) {
      return res.status(400).json({ message: 'direction must be up or down' });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found' });

    const idx = mod.lessons.findIndex((l) => l._id.toString() === req.params.lessonId);
    if (idx === -1) return res.status(404).json({ message: 'Lesson not found' });

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= mod.lessons.length) {
      return res.status(400).json({ message: 'Cannot move lesson further in that direction' });
    }

    const [moved] = mod.lessons.splice(idx, 1);
    mod.lessons.splice(targetIdx, 0, moved);
    mod.lessons.forEach((l, i) => {
      l.order = i;
    });

    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error moving lesson', error: err.message });
  }
};

// POST /api/courses/:courseId/modules/:moduleId/lessons/upload  (admin only, multer in route)
const uploadLessonFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    res.json({ url: getFileUrl(req.file) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error uploading lesson file', error: err.message });
  }
};

// PUT /api/courses/:courseId/modules/:moduleId/lessons/:lessonId  (admin only)
const updateLesson = async (req, res) => {
  try {
    const { title, type, content, duration, order } = req.body;
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found' });

    const lesson = mod.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

    if (title !== undefined) lesson.title = title;
    if (type !== undefined) lesson.type = type;
    if (content !== undefined) lesson.content = content;
    if (duration !== undefined) lesson.duration = duration;
    if (order !== undefined) lesson.order = order;

    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating lesson', error: err.message });
  }
};

// DELETE /api/courses/:courseId/modules/:moduleId/lessons/:lessonId  (admin only)
const deleteLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found' });

    const lesson = mod.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

    lesson.deleteOne();
    await course.save();
    res.json({ message: 'Lesson deleted successfully', course });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting lesson', error: err.message });
  }
};

module.exports = {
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
};
