const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const quizRoutes = require("./routes/quizRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const activityLogRoutes = require("./routes/activityLogRoutes");
const chatRoutes = require("./routes/chatRoutes");
const registerSwagger = require("./config/swagger");
const HttpError = require("./utils/HttpError");
const errorHandler = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("CORS origin not allowed"));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ success: true, message: "LMS API is healthy" });
});

registerSwagger(app);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/courses", courseRoutes);
app.use("/api/v1/enrollments", enrollmentRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/uploads", uploadRoutes);
app.use("/api/v1/quizzes", quizRoutes);
app.use("/api/v1/assignments", assignmentRoutes);
app.use("/api/v1/admin/logs", activityLogRoutes);
app.use("/api/v1/chat", chatRoutes);

app.use((req, res, next) => {
  next(new HttpError(404, `Route not found: ${req.originalUrl}`));
});

app.use(errorHandler);

module.exports = app;
