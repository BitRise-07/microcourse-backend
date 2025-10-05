const Category = require("../models/Category");

// Create Category 
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: { code: "FIELD_REQUIRED", field: "name", message: "Category name is required" } });

    const existing = await Category.findOne({ name });
    if (existing) return res.status(400).json({ error: { code: "ALREADY_EXISTS", message: "Category already exists" } });

    const category = await Category.create({ name, description });

    res.status(201).json({ success: true, message: "Category created successfully", data: category });
  } catch (err) {
    next(err);
  }
};

// Update Category
exports.updateCategory = async (req, res, next) => {
  try {
    const { categoryId, name, description } = req.body;
    if (!categoryId || !name) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "categoryId and name are required" } });

    const category = await Category.findByIdAndUpdate(categoryId, { name, description }, { new: true });
    if (!category) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Category not found" } });

    res.status(200).json({ success: true, message: "Category updated successfully", data: category });
  } catch (err) {
    next(err);
  }
};

// Delete Category
exports.deleteCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.body;
    if (!categoryId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "categoryId required" } });

    const category = await Category.findByIdAndDelete(categoryId);
    if (!category) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Category not found" } });

    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (err) {
    next(err);
  }
};

// Get all categories
exports.getAllCategory = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};
