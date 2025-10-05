require("dotenv").config();
const mongoose = require("mongoose");

exports.connect = () => {
  const MONGO_URL = process.env.MONGODB_URL;
  mongoose
    .connect(MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(() => console.log("DB connected successfully"))
    .catch((err) => {
      console.error("DB connection failed:", err);
      process.exit(1);
    });
};
