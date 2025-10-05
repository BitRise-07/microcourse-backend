const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  courseName: { type: String, required: true, trim: true },
  courseDescription: { type: String },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  whatYouWillLearn: { type: String, required: true },
  courseContent: [{ type: mongoose.Schema.Types.ObjectId, ref: "Section" }],
  price: { type: Number, required: true },
  thumbnail: { type: String },
  tag: { type: [String], default: [] },
  studentsEnrolled: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  instructions: { type: [String], default: [] },
  status: { type: String, enum: ["Draft", "Published"], default: "Draft" },
  serial: { type: String }, 
}, { timestamps: true });

module.exports = mongoose.model("Course", courseSchema);
