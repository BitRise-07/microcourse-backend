const express = require("express");
const router = express.Router();
const { auth, isAdmin } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const { approveCreator, publishCourse, seedDatabase, setCourseStatus, getAllCoursesAdmin, getCreators } = require("../controllers/Admin");

router.post("/approve-creator", auth, requireRole("Admin"), approveCreator);
router.post("/publish-course", auth, requireRole("Admin"), publishCourse);
router.post("/seed", requireRole("Admin"), seedDatabase);
router.post("/course/status", auth, requireRole("Admin"), setCourseStatus);
router.get("/courses", auth, requireRole("Admin"), getAllCoursesAdmin);
router.get("/creators", auth, requireRole("Admin"), getCreators);

module.exports = router;
