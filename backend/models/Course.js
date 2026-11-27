const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['video', 'pdf', 'text'], required: true },
  content: { type: String, required: true }, // URL (video/pdf) or plain text
  duration: { type: Number, default: 0 },    // minutes (0 for text/pdf)
  order: { type: Number, default: 0 },
}, { timestamps: true });

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  order: { type: Number, default: 0 },
  lessons: [lessonSchema],
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true },
  description: { type: String, required: [true, 'Description is required'] },
  thumbnail: { type: String, default: '' },
  price: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  modules: [moduleSchema],
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
