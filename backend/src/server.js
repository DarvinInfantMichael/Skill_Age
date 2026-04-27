require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const institutionRoutes = require("./routes/institutionRoutes");
const userRoutes = require("./routes/userRoutes");
const courseRoutes = require("./routes/courseRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const academicRoutes = require("./routes/academicRoutes");
const skillProjectRoutes = require("./routes/skillProjectRoutes");
const placementRoutes = require("./routes/placementRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const aiRoutes = require("./routes/aiRoutes");
const studentProfileRoutes = require("./routes/studentProfileRoutes");
const placementDriveRoutes = require("./routes/placementDriveRoutes");
const integrationRoutes = require("./routes/integrationRoutes");
const quizRoutes = require("./routes/quizRoutes");

// Initialize app
const app = express();

// Connect to database
connectDB();

// Middleware
const _frontendEnv = process.env.FRONTEND_URL || "http://localhost:5173";
const allowedOrigins = _frontendEnv
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/institutions", institutionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/academics", academicRoutes);
app.use("/api/student-profile", skillProjectRoutes);
app.use("/api/placements", placementRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/profile", studentProfileRoutes);
app.use("/api/placement-drives", placementDriveRoutes);
app.use("/api/recruiter", require("./routes/recruiterRoutes"));
app.use("/api/integrations", integrationRoutes);
app.use("/api/quizzes", quizRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "SkillSage API is running",
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start server
const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
