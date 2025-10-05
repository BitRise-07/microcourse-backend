const User = require("../models/User");
const Course = require("../models/Course");
const Category = require("../models/Category");
const bcrypt = require("bcrypt");


exports.seedDatabase = async (req, res) => {
  try {
    const existingAdmin = await User.findOne({ email: "raushan.r.8789@gmail.com" });
    if (existingAdmin) {
      return res.status(400).json({ success: false, message: "Seed data already exists" });
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    const admin = await User.create({
      firstName: "System",
      lastName: "Admin",
      email: "raushan.r.8789@gmail.com",
      password: hashedPassword,
      accountType: "Admin",
    });

    const categories = await Category.insertMany([
      { name: "Web Development", description: "Learn to build modern web apps" },
      { name: "Data Science", description: "Master data analysis and ML" },
      { name: "Mobile Apps", description: "Create Android & iOS apps" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Seed data created successfully",
      data: { admin, categories },
    });
  } catch (error) {
    console.error("Error in seeding:", error);
    res.status(500).json({
      success: false,
      message: "Error while creating seed data",
      error: error.message,
    });
  }
};
exports.approveCreator = async (req, res, next) => {
  try {
    const { creatorId } = req.body;
    if (!creatorId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "creatorId required" } });

    const user = await User.findById(creatorId);
    if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });

    if (user.accountType !== "Creator") {
      user.accountType = "Creator";
    }
    user.isApproved = true; 
    await user.save();

    res.status(200).json({ success: true, message: "User promoted to Creator and approved" });
  } catch (err) {
    next(err);
  }
};


// Publish course 
exports.publishCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "courseId required" } });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Course not found" } });

    course.status = "Published";
    await course.save();

    res.status(200).json({ success: true, message: "Course published" });
  } catch (err) {
    next(err);
  }
};

// set course status (Draft or Published)
exports.setCourseStatus = async (req, res, next) => {
  try {
    const { courseId, status } = req.body;
    if (!courseId || !status) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "courseId and status required" } });
    if (!['Draft','Published'].includes(status)) return res.status(400).json({ error: { code: "INVALID_STATUS", message: "Status must be Draft or Published" } });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Course not found" } });

    course.status = status;
    await course.save();
    res.status(200).json({ success: true, message: `Course set to ${status}` });
  } catch (err) { next(err); }
};

//  list all courses
exports.getAllCoursesAdmin = async (req, res, next) => {
  try {
    const courses = await Course.find({})
      .populate("instructor", "firstName lastName email accountType")
      .populate("category");
    res.status(200).json({ success: true, data: courses });
  } catch (err) { next(err); }
};

// list creators
exports.getCreators = async (req, res, next) => {
  try {
    const creators = await User.find({ accountType: 'Creator' }).select('-password');
    res.status(200).json({ success: true, data: creators });
  } catch (err) { next(err); }
};