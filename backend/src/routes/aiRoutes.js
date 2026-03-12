const express = require("express");
const router = express.Router();
const multer = require("multer");
const { protect } = require("../middleware/auth");
const {
  analyzeResume,
  analyzeResumeWithJD,
  chat,
  uploadResume,
  getRecommendations,
  getChatHistory,
  clearChatHistory,
  newChat,
  getSessions,
  updateSessionTitle,
} = require("../controllers/aiController");

// Configure multer for in-memory PDF/DOCX storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "application/pdf" ||
      file.mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.originalname.toLowerCase().endsWith(".docx")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and DOCX files are allowed"), false);
    }
  },
});

// All routes require authentication
router.use(protect);

router.post("/analyze-resume", analyzeResume);
router.post("/analyze-resume-jd", analyzeResumeWithJD);
router.post("/chat", chat);
router.post("/new-chat", newChat);
router.get("/sessions", getSessions);
router.patch("/sessions/:sessionId/title", updateSessionTitle);
router.get("/chat-history", getChatHistory);
router.delete("/chat-history", clearChatHistory);
router.get("/recommendations", getRecommendations);
router.post(
  "/upload-resume",
  (req, res, next) => {
    upload.single("resume")(req, res, (error) => {
      if (!error) return next();

      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File size must be under 5MB" });
      }

      return res
        .status(400)
        .json({ message: error.message || "Invalid file upload request" });
    });
  },
  uploadResume,
);

module.exports = router;
