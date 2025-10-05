const cloudinary = require("cloudinary").v2;

exports.uploadImageToCloudinary = async (file, folder = "microcourses") => {
  if (!file) throw new Error("File required");
  const options = { folder, resource_type: "auto" };
  const result = await cloudinary.uploader.upload(file.tempFilePath, options);
  return result;
};
