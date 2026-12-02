const mongoose = require('mongoose');

const courseChunkSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    moduleTitle: {
      type: String,
      default: '',
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    lessonTitle: {
      type: String,
      default: '',
    },
    sourceType: {
      type: String,
      enum: ['course', 'pdf', 'text'],
      default: 'text',
    },
    chunkIndex: {
      type: Number,
      default: 0,
    },
    text: {
      type: String,
      required: true,
    },
    embedding: {
      type: [Number],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CourseChunk', courseChunkSchema);
