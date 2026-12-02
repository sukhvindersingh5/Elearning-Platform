const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Course = require('../models/Course');

// ─── ADMIN CONTROLLERS ────────────────────────────────────────────────────────

// POST /api/quizzes  (Admin only)
const createQuiz = async (req, res) => {
  try {
    const { title, courseId, moduleId, passingScore, questions } = req.body;
    if (!title || !courseId || !moduleId || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Title, courseId, moduleId, and at least one question are required' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Validate that module exists
    const mod = course.modules.id(moduleId);
    if (!mod) return res.status(404).json({ message: 'Module not found in this course' });

    const quiz = await Quiz.create({
      title,
      course: courseId,
      module: moduleId,
      passingScore: passingScore !== undefined ? Number(passingScore) : 70,
      questions,
    });

    res.status(201).json(quiz);
  } catch (err) {
    console.error('Create quiz error:', err);
    res.status(500).json({ message: 'Server error creating quiz', error: err.message });
  }
};

// PUT /api/quizzes/:id  (Admin only)
const updateQuiz = async (req, res) => {
  try {
    const { title, passingScore, questions } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    if (title !== undefined) quiz.title = title;
    if (passingScore !== undefined) quiz.passingScore = Number(passingScore);
    if (Array.isArray(questions)) quiz.questions = questions;

    await quiz.save();
    res.json(quiz);
  } catch (err) {
    console.error('Update quiz error:', err);
    res.status(500).json({ message: 'Server error updating quiz', error: err.message });
  }
};

// DELETE /api/quizzes/:id  (Admin only)
const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    await quiz.deleteOne();
    await QuizAttempt.deleteMany({ quiz: req.params.id });
    res.json({ message: 'Quiz deleted successfully' });
  } catch (err) {
    console.error('Delete quiz error:', err);
    res.status(500).json({ message: 'Server error deleting quiz', error: err.message });
  }
};

// GET /api/quizzes/admin/module/:moduleId  (Admin: includes correct answers)
const getQuizByModuleAdmin = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ module: req.params.moduleId });
    res.json(quiz || null);
  } catch (err) {
    console.error('Get admin quiz error:', err);
    res.status(500).json({ message: 'Server error fetching quiz', error: err.message });
  }
};

// ─── STUDENT CONTROLLERS ──────────────────────────────────────────────────────

// GET /api/quizzes/course/:courseId  (Student: list module IDs in a course that have quizzes)
const getCourseQuizModules = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId }).select('module');
    res.json(quizzes.map((q) => q.module.toString()));
  } catch (err) {
    console.error('Get course quiz modules error:', err);
    res.status(500).json({ message: 'Server error fetching course quizzes', error: err.message });
  }
};

// GET /api/quizzes/module/:moduleId  (Student: hides correctOptionIndex)
const getQuizByModuleStudent = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ module: req.params.moduleId });
    if (!quiz) return res.json(null);

    // Hide correct answers from student view
    const sanitizedQuestions = quiz.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
    }));

    // Find previous attempts by this student
    const attempts = await QuizAttempt.find({
      student: req.user._id,
      quiz: quiz._id,
    }).sort({ createdAt: -1 });

    res.json({
      _id: quiz._id,
      title: quiz.title,
      course: quiz.course,
      module: quiz.module,
      passingScore: quiz.passingScore,
      questions: sanitizedQuestions,
      attempts,
    });
  } catch (err) {
    console.error('Get student quiz error:', err);
    res.status(500).json({ message: 'Server error fetching quiz', error: err.message });
  }
};

// POST /api/quizzes/:id/submit  (Student submit attempt)
const submitQuizAttempt = async (req, res) => {
  try {
    const { answers } = req.body; // array of { questionId, selectedOptionIndex }
    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers array is required' });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    let correctCount = 0;
    const evaluatedAnswers = [];
    const questionReview = [];

    quiz.questions.forEach((q) => {
      const submitted = answers.find((a) => a.questionId.toString() === q._id.toString());
      const selectedIndex = submitted !== undefined ? submitted.selectedOptionIndex : -1;
      const isCorrect = selectedIndex === q.correctOptionIndex;

      if (isCorrect) correctCount += 1;

      evaluatedAnswers.push({
        questionId: q._id,
        selectedOptionIndex: selectedIndex,
        isCorrect,
      });

      questionReview.push({
        questionId: q._id,
        questionText: q.questionText,
        options: q.options,
        selectedOptionIndex: selectedIndex,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation || '',
      });
    });

    const totalQuestions = quiz.questions.length;
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    const attempt = await QuizAttempt.create({
      student: req.user._id,
      quiz: quiz._id,
      course: quiz.course,
      answers: evaluatedAnswers,
      score: correctCount,
      totalQuestions,
      percentage,
      passed,
    });

    res.status(201).json({
      attempt,
      review: questionReview,
    });
  } catch (err) {
    console.error('Submit quiz error:', err);
    res.status(500).json({ message: 'Server error scoring quiz', error: err.message });
  }
};

module.exports = {
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getQuizByModuleAdmin,
  getCourseQuizModules,
  getQuizByModuleStudent,
  submitQuizAttempt,
};
