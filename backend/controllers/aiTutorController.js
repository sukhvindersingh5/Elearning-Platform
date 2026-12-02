const Course = require('../models/Course');
const CourseChunk = require('../models/CourseChunk');
const Enrollment = require('../models/Enrollment');
const TutorChat = require('../models/TutorChat');
const { indexCourse, generateTutorAnswer, hasGeminiKey } = require('../services/ragService');

// POST /api/ai-tutor/index/:courseId  (Admin only)
const indexCourseMaterials = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const result = await indexCourse(course);
    res.json({
      message: `Indexed ${result.chunkCount} chunks across ${result.lessonCount} lessons`,
      ...result,
    });
  } catch (err) {
    console.error('AI Tutor index error:', err);
    res.status(500).json({ message: 'Failed to index course materials', error: err.message });
  }
};

// GET /api/ai-tutor/status/:courseId  (Private: student or admin)
const getIndexStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const chunkCount = await CourseChunk.countDocuments({ course: courseId });
    const latest = await CourseChunk.findOne({ course: courseId }).sort({ updatedAt: -1 }).select('updatedAt');

    res.json({
      indexed: chunkCount > 0,
      chunkCount,
      lastIndexedAt: latest?.updatedAt || null,
      hasGeminiKey: hasGeminiKey(),
    });
  } catch (err) {
    console.error('AI Tutor status error:', err);
    res.status(500).json({ message: 'Failed to check index status', error: err.message });
  }
};

// GET /api/ai-tutor/chat/:courseId  (Student only)
const getChatHistory = async (req, res) => {
  try {
    const chat = await TutorChat.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });
    res.json(chat?.messages || []);
  } catch (err) {
    console.error('Get AI chat error:', err);
    res.status(500).json({ message: 'Failed to load chat history', error: err.message });
  }
};

// POST /api/ai-tutor/ask/:courseId  (Student or Admin)
const askAiTutor = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (req.user.role === 'student') {
      const enrolled = await Enrollment.findOne({ student: req.user._id, course: courseId });
      if (!enrolled) {
        return res.status(403).json({ message: 'Please enroll in this course to use the AI Tutor' });
      }
    }

    let chat = await TutorChat.findOne({ student: req.user._id, course: courseId });
    if (!chat) {
      chat = new TutorChat({ student: req.user._id, course: courseId, messages: [] });
    }

    const trimmedQ = question.trim();
    const { answer, sources, mode } = await generateTutorAnswer(course, trimmedQ, chat.messages);

    chat.messages.push({ role: 'user', content: trimmedQ, sources: [] });
    chat.messages.push({ role: 'assistant', content: answer, sources });
    await chat.save();

    res.json({
      answer,
      sources,
      mode,
      messages: chat.messages,
    });
  } catch (err) {
    console.error('Ask AI Tutor error:', err);
    res.status(500).json({ message: 'Failed to generate AI Tutor answer', error: err.message });
  }
};

// DELETE /api/ai-tutor/chat/:courseId  (Student or Admin)
const clearChatHistory = async (req, res) => {
  try {
    await TutorChat.findOneAndDelete({
      student: req.user._id,
      course: req.params.courseId,
    });
    res.json({ message: 'Chat history cleared' });
  } catch (err) {
    console.error('Clear AI chat error:', err);
    res.status(500).json({ message: 'Failed to clear chat history', error: err.message });
  }
};

module.exports = {
  indexCourseMaterials,
  getIndexStatus,
  getChatHistory,
  askAiTutor,
  clearChatHistory,
};
