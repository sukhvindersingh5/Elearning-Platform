const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// Helper: compute total lessons and progress percentage for a course + completedLessons array
function computeProgress(course, completedLessons = []) {
  const allLessonIds = new Set();
  if (course && Array.isArray(course.modules)) {
    for (const mod of course.modules) {
      if (Array.isArray(mod.lessons)) {
        for (const lesson of mod.lessons) {
          allLessonIds.add(lesson._id.toString());
        }
      }
    }
  }
  const totalLessons = allLessonIds.size;
  const completedSet = new Set(
    completedLessons
      .map((id) => id.toString())
      .filter((id) => allLessonIds.has(id))
  );
  const completedCount = completedSet.size;
  const progressPercent =
    totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  return { totalLessons, completedCount, progressPercent };
}

// POST /api/enrollments/:courseId  (student only)
const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    if (!course.isPublished) {
      return res.status(400).json({ message: 'This course is not published yet' });
    }

    const existing = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });
    if (existing) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
    });

    const populated = await Enrollment.findById(enrollment._id).populate({
      path: 'course',
      populate: { path: 'createdBy', select: 'name email' },
    });

    const progress = computeProgress(populated.course, populated.completedLessons);

    res.status(201).json({
      ...populated.toObject(),
      ...progress,
    });
  } catch (err) {
    console.error('Enroll error:', err);
    res.status(500).json({ message: 'Server error enrolling in course', error: err.message });
  }
};

// GET /api/enrollments/my  (student only)
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: { path: 'createdBy', select: 'name email' },
      })
      .sort({ lastAccessedAt: -1 });

    // Filter out enrollments whose course may have been deleted
    const results = enrollments
      .filter((e) => e.course !== null)
      .map((e) => {
        const progress = computeProgress(e.course, e.completedLessons);
        return {
          ...e.toObject(),
          ...progress,
        };
      });

    res.json(results);
  } catch (err) {
    console.error('Get my enrollments error:', err);
    res.status(500).json({ message: 'Server error fetching enrollments', error: err.message });
  }
};

// GET /api/enrollments/course/:courseId  (student only)
const getEnrollmentByCourse = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    }).populate({
      path: 'course',
      populate: { path: 'createdBy', select: 'name email' },
    });

    if (!enrollment || !enrollment.course) {
      return res.status(404).json({ message: 'You are not enrolled in this course' });
    }

    const progress = computeProgress(enrollment.course, enrollment.completedLessons);

    res.json({
      ...enrollment.toObject(),
      ...progress,
    });
  } catch (err) {
    console.error('Get enrollment error:', err);
    res.status(500).json({ message: 'Server error fetching enrollment', error: err.message });
  }
};

// POST /api/enrollments/:courseId/lessons/:lessonId/toggle  (student only)
const toggleLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    }).populate('course');

    if (!enrollment || !enrollment.course) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Verify the lesson exists inside this course
    let lessonExists = false;
    for (const mod of enrollment.course.modules || []) {
      if (mod.lessons && mod.lessons.id(lessonId)) {
        lessonExists = true;
        break;
      }
    }
    if (!lessonExists) {
      return res.status(404).json({ message: 'Lesson not found in this course' });
    }

    const idx = enrollment.completedLessons.findIndex(
      (id) => id.toString() === lessonId
    );
    if (idx > -1) {
      enrollment.completedLessons.splice(idx, 1);
    } else {
      enrollment.completedLessons.push(lessonId);
    }

    enrollment.lastAccessedAt = new Date();
    await enrollment.save();

    const progress = computeProgress(enrollment.course, enrollment.completedLessons);

    res.json({
      completedLessons: enrollment.completedLessons,
      ...progress,
    });
  } catch (err) {
    console.error('Toggle lesson error:', err);
    res.status(500).json({ message: 'Server error updating progress', error: err.message });
  }
};

module.exports = {
  enrollInCourse,
  getMyEnrollments,
  getEnrollmentByCourse,
  toggleLessonComplete,
};
