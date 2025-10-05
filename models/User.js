const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, unique: true },
  password: { type: String, required: true },
  accountType: { type: String, enum: ["Admin", "Learner", "Creator"], required: true },
  isApproved: { type: Boolean, default: false }, 
  courses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
  image: { type: String, default: null },
  token: { type: String },
  resetPasswordExpires: { type: Date },
}, { timestamps: true });


userSchema.pre("save", function (next) {
  if (this.accountType !== "Creator") {
    this.isApproved = undefined; 
  }
  next();
});

module.exports = mongoose.model("User", userSchema);
