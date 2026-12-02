const mongoose = require('mongoose');

const tutorMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    sources: [
      {
        moduleTitle: String,
        lessonTitle: String,
        sourceType: String,
        snippet: String,
      },
    ],
  },
  { timestamps: true }
);

const tutorChatSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    messages: [tutorMessageSchema],
  },
  { timestamps: true }
);

tutorChatSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('TutorChat', tutorChatSchema);
