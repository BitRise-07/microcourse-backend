const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/rbac");
const {
  createCategory,
  updateCategory,
  deleteCategory,
  getAllCategory
} = require("../controllers/Category");

router.post("/createCategory", auth, requireRole("Admin"), createCategory);
router.post("/updateCategory", auth, requireRole("Admin"), updateCategory);
router.post("/deleteCategory", auth, requireRole("Admin"), deleteCategory);

router.get("/all", getAllCategory);

module.exports = router;
