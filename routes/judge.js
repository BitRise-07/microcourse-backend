const express = require("express");
const path = require("path");
const router = express.Router();

router.get("/api/health", (req, res) => {
  res.json({ success: true, message: "ok" });
});

router.get("/api/_meta", (req, res) => {
  res.json({
    name: "MicroCourses",
    version: "1.0.0",
    description: "Mini LMS for creators, admin, learners",
  });
});

module.exports = router;
