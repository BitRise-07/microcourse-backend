const User = require("../models/User");
const OTP = require("../models/OTP");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const otpGenerator = require("otp-generator");
const mailSender = require("../utils/mailSender");

// send OTP
exports.sendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: { code: "FIELD_REQUIRED", field: "email", message: "Email is required" } });

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ error: { code: "USER_EXISTS", message: "User already exists" } });

    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false, digits: true });

    while (await OTP.findOne({ otp })) {
      otp = otpGenerator.generate(6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false, digits: true });
    }

    await OTP.create({ email, otp });

    await mailSender(email, "Your MicroCourses OTP", `<p>Your OTP is <b>${otp}</b>. It will expire in 5 minutes.</p>`);

    res.status(200).json({ success: true, message: "OTP sent successfully" });
  } catch (err) {
    next(err);
  }
};

// sign up
exports.signUp = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, confirmPassword, accountType, contactNumber, otp } = req.body;

    if (!firstName || !lastName || !email || !password || !confirmPassword || !accountType || !otp) {
      return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "All required fields must be provided" } });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: { code: "PASSWORD_MISMATCH", message: "Password and confirm password must match" } });
    }

    if (!["Learner", "Creator"].includes(accountType)) {
      return res.status(400).json({ error: { code: "INVALID_ROLE", message: "Invalid account type" } });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: { code: "USER_EXISTS", message: "User already exists" } });

    const recentOtp = await OTP.find({ email }).sort({ createdAt: -1 }).limit(1);
    if (!recentOtp.length) return res.status(400).json({ error: { code: "OTP_NOT_FOUND", message: "OTP not found" } });

    if (recentOtp[0].otp !== otp) return res.status(400).json({ error: { code: "OTP_INVALID", message: "OTP is invalid" } });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      accountType,
      image: `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(firstName + " " + lastName)}`,
    });

    res.status(201).json({ success: true, message: "User registered successfully", data: { id: user._id, email: user.email } });
  } catch (err) {
    next(err);
  }
};

// login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "Email and password are required" } });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: { code: "USER_NOT_FOUND", message: "User does not exist" } });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Password is incorrect" } });

    const payload = { id: user._id, email: user.email, accountType: user.accountType };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "2h" });

    user.token = token;
    await user.save();

    user.password = undefined;

    res.cookie("token", token, { expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), httpOnly: true });
    res.status(200).json({ success: true, token, user, message: "Logged in successfully" });
  } catch (err) {
    next(err);
  }
};
