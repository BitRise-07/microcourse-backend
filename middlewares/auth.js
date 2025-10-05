const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.auth = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req.body?.token ||
      (req.header("Authorization") || "").replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        error: { code: "TOKEN_MISSING", message: "Token is missing" },
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        error: { code: "TOKEN_INVALID", message: "Token is invalid" },
      });
    }

    req.user = decoded;
    req.userDoc = await User.findById(decoded.id).select("-password");
    next();
  } catch (err) {
    next(err);
  }
};
