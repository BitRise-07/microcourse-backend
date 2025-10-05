const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  videoUrl: { type: String, required: true },
  transcript: { type: String, required: true },
  order: { type: Number, required: true },
});

const sectionSchema = new mongoose.Schema({
  sectionName: { type: String, required: true },
  lessons: { type: [lessonSchema], default: [] } 
}, { timestamps: true });

module.exports = mongoose.model("Section", sectionSchema);
