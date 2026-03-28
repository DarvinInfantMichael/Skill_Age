const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getGitHubRepos,
  getLeetCodeStats,
} = require("../controllers/integrationController");

// All routes require student authentication
router.use(protect);
router.use(authorize("student"));

// GitHub
router.get("/github/:username/repos", getGitHubRepos);

// LeetCode
router.get("/leetcode/:username", getLeetCodeStats);

module.exports = router;
