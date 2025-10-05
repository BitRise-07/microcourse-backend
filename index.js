require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const fileUpload = require("express-fileupload");

const database = require("./config/database");
const cloudinaryConnect = require("./config/cloudinary");
const rateLimiter = require("./middlewares/rateLimiter");
const idempotency = require("./middlewares/idempotency");
const errorHandler = require("./middlewares/errorHandler");

// routes
const authRoutes = require("./routes/auth");
const courseRoutes = require("./routes/courses");
const adminRoutes = require("./routes/admin");
const judgeRoutes = require("./routes/judge");
const categoryRoutes = require("./routes/category");

const app = express();

// Connect DB and Cloudinary
database.connect();
cloudinaryConnect();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
  })
);
app.use(fileUpload({ useTempFiles: true, tempFileDir: "/tmp/" }));
app.use(rateLimiter);
app.use(idempotency);

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/category", categoryRoutes);
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/", judgeRoutes);

app.use(errorHandler);

module.exports = app;
