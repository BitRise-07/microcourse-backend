const cloudinary = require("cloudinary").v2;

module.exports = () => {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUD_NAME,
      api_key: process.env.API_KEY,
      api_secret: process.env.API_SECRET,
      secure: true,
    });
    console.log("Cloudinary configured");
  } catch (err) {
    console.error("Cloudinary connect error:", err);
  }
};
