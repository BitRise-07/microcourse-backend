const mongoose = require("mongoose");

const completedLessonSchema = new mongoose.Schema({
  section: { type: mongoose.Schema.Types.ObjectId, ref: "Section" },
  lessonOrder: { type: Number },
});

const courseProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  completedLessons: { type: [completedLessonSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("CourseProgress", courseProgressSchema);
