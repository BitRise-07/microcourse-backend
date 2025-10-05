const crypto = require("crypto");

exports.generateSerial = (userId, courseId) => {
  const data = `${userId}:${courseId}:${Date.now()}:${Math.random()}`;
  return crypto.createHash("sha256").update(data).digest("hex");
};
