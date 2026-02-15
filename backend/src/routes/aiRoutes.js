const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const { analyzeResume, chat, uploadResume } = require('../controllers/aiController');

// Configure multer for in-memory PDF storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// All routes require authentication
router.use(protect);

router.post('/analyze-resume', analyzeResume);
router.post('/chat', chat);
router.post('/upload-resume', upload.single('resume'), uploadResume);

module.exports = router;
