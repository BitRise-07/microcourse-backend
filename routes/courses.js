const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const {
  createCourse,
  getAllCourses,
  getCourseDetails,
  enroll,
  completeLesson,
  getMyCourses,
  getEnrolledCourses,
  getMyCertificates
} = require("../controllers/Courses");
const {
  createSection,
  addLesson,
  updateSection,
  deleteSection
} = require("../controllers/Section");

// course routes
router.post("/createCourse", auth, requireRole("Creator"), createCourse);
router.get("/getAllCourses", getAllCourses);
router.get("/mine", auth, requireRole("Creator"), getMyCourses);
router.get("/enrolled", auth, requireRole("Learner"), getEnrolledCourses);
router.get("/certificates", auth, getMyCertificates);
router.post("/getCourseDetails", getCourseDetails);

// enroll and progress
router.post("/enroll", auth, requireRole("Learner"), enroll);
router.post("/completeLesson", auth, requireRole("Learner"), completeLesson);

// sections & lessons (creator)
router.post("/addSection", auth, requireRole("Creator"), createSection);
router.post("/addLesson", auth, requireRole("Creator"), addLesson);
router.post("/updateSection", auth, requireRole("Creator"), updateSection);
router.post("/deleteSection", auth, requireRole("Creator"), deleteSection);

module.exports = router;
