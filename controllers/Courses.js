const Course = require("../models/Course");
const User = require("../models/User");
const Category = require("../models/Category");
const Section = require("../models/Section");
const Certificate = require("../models/Certificate");
const CourseProgress = require("../models/CourseProgress");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
const { paginate } = require("../utils/pagination");
const { generateSerial } = require("../utils/certificate");

// Create course 
exports.createCourse = async (req, res, next) => {
  try {
    const { courseName, courseDescription, whatYouWillLearn, price, tag, category } = req.body;
    const thumbnail = req.files?.thumbnailImage;

    if (!courseName || !whatYouWillLearn || !price || !thumbnail || !category) {
      return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "All fields including category are required" } });
    }

    const instructorId = req.user.id;
    const instructor = await User.findById(instructorId);
    if (!instructor) return res.status(404).json({ error: { code: "USER_NOT_FOUND", message: "Instructor not found" } });

    if (instructor.accountType === "Creator" && !instructor.isApproved) {
      return res.status(403).json({ error: { code: "CREATOR_NOT_APPROVED", message: "Creator account is not approved yet" } });
    }

    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) return res.status(404).json({ error: { code: "INVALID_CATEGORY", message: "Invalid category ID" } });

    const uploaded = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME);

    const newCourse = await Course.create({
      courseName,
      courseDescription,
      whatYouWillLearn,
      instructor: instructor._id,
      price: Number(price),
      tag: Array.isArray(tag) ? tag : (typeof tag === "string" ? tag.split(",").map(s => s.trim()) : []),
      thumbnail: uploaded.secure_url,
      category: categoryDoc._id,
      status: "Draft",
    });

    instructor.courses.push(newCourse._id);
    await instructor.save();

    res.status(201).json({ success: true, message: "Course created successfully", data: newCourse });
  } catch (err) {
    next(err);
  }
};


// List published courses 
exports.getAllCourses = async (req, res, next) => {
  try {
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = Math.max(0, parseInt(req.query.offset) || 0);

    const result = await paginate(Course.find({ status: "Published" }).populate("instructor", "-password").populate("category"), limit, offset);

    res.status(200).json({
      success: true,
      message: "Data for all courses fetched successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyCourses = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const courses = await Course.find({ instructor: instructorId })
      .populate("instructor", "-password")
      .populate("category");

    return res.status(200).json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
};

// Get courses enrolled 
exports.getEnrolledCourses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const courses = await Course.find({ studentsEnrolled: userId })
      .populate("instructor", "-password")
      .populate("category");
    return res.status(200).json({ success: true, data: courses });
  } catch (err) { next(err); }
};

// Get user certificates
exports.getMyCertificates = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const certs = await Certificate.find({ user: userId }).populate({ path: 'course' });
    return res.status(200).json({ success: true, data: certs });
  } catch (err) { next(err); }
};

// Get course details 
exports.getCourseDetails = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", field: "courseId", message: "courseId is required" } });

    const course = await Course.findById(courseId)
      .populate({ path: "instructor", select: "-password" })
      .populate("category")
      .populate({ path: "courseContent" });

    if (!course) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Course not found" } });

    if (course.status !== "Published") {
      const requester = req.user;
      if (!requester || (requester.id !== String(course.instructor._id) && requester.accountType !== "Admin")) {
        return res.status(403).json({ error: { code: "FORBIDDEN", message: "Course not available" } });
      }
    }

    res.status(200).json({ success: true, message: "Course details fetched successfully", data: course });
  } catch (err) {
    next(err);
  }
};

// Enroll student (Learner)
exports.enroll = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", field: "courseId", message: "courseId is required" } });

    const course = await Course.findById(courseId);
    if (!course || course.status !== "Published") return res.status(404).json({ error: { code: "NOT_FOUND", message: "Course not found or not published" } });

    const userId = req.user.id;

    if (String(course.instructor) === String(userId)) {
      return res.status(400).json({ error: { code: "INVALID_ACTION", message: "Instructor cannot enroll their own course" } });
    }

    if (!course.studentsEnrolled.includes(userId)) {
      course.studentsEnrolled.push(userId);
      await course.save();
    }

    let progress = await require("../models/CourseProgress").findOne({ user: userId, course: courseId });
    if (!progress) {
      progress = await require("../models/CourseProgress").create({ user: userId, course: courseId, completedLessons: [] });
    }

    res.status(200).json({ success: true, message: "Enrolled successfully" });
  } catch (err) {
    next(err);
  }
};

// Complete lesson and issue certificate if course complete
exports.completeLesson = async (req, res, next) => {
  try {
    const { courseId, sectionId, lessonOrder, lessonId } = req.body;
    if (!courseId || !sectionId || (!lessonOrder && !lessonId)) {
      return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "courseId, sectionId and lessonOrder or lessonId are required" } });
    }

    const course = await Course.findById(courseId).populate("courseContent");
    if (!course) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Course not found" } });

    const section = await Section.findById(sectionId);
    if (!section) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Section not found" } });

    let lesson;
    if (lessonId) {
      lesson = section.lessons.id(lessonId);
    } else {
      lesson = section.lessons.find(l => l.order === Number(lessonOrder));
    }
    if (!lesson) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Lesson not found" } });

    const userId = req.user.id;

    const lessonNumber = lessonOrder ? Number(lessonOrder) : lesson.order;

    // Update CourseProgress
    let progress = await CourseProgress.findOne({ user: userId, course: courseId });
    if (!progress) {
      progress = await CourseProgress.create({ user: userId, course: courseId, completedLessons: [] });
    }

    const already = progress.completedLessons.some(cl => String(cl.section) === String(sectionId) && cl.lessonOrder === lessonNumber);
    if (!already) {
      progress.completedLessons.push({ section: sectionId, lessonOrder: lessonNumber });
      await progress.save();
    }

    const sections = await Section.find({ _id: { $in: course.courseContent } });
    const totalLessons = sections.reduce((sum, s) => sum + s.lessons.length, 0);

    const uniqueCompleted = new Map();
    progress.completedLessons.forEach(cl => uniqueCompleted.set(`${cl.section}:${cl.lessonOrder}`, true));
    const completedCount = uniqueCompleted.size;

    if (completedCount === totalLessons) {
      let existingCert = await Certificate.findOne({ user: userId, course: courseId });
      if (!existingCert) {
        const serialHash = generateSerial(userId, courseId);
        const cert = await Certificate.create({ user: userId, course: courseId, serialHash });
        return res.status(200).json({ success: true, message: "Lesson completed. Certificate issued.", certificate: cert });
      }
      return res.status(200).json({ success: true, message: "Lesson completed. Certificate already issued.", certificate: existingCert });
    }

    res.status(200).json({ success: true, message: "Lesson completed", progress: { completed: completedCount, total: totalLessons } });

  } catch (err) {
    next(err);
  }
};
