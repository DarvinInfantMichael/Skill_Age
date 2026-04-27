const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getGitHubRepos,
  getLeetCodeStats,
  syncGitHubRepos,
  removeGitHubSync,
  getGitHubSync,
  syncLeetCode,
  getLeetCodeSync,
} = require("../controllers/integrationController");

// All routes require student authentication
router.use(protect);
router.use(authorize("student"));

// GitHub – persisted sync (store + embeddings)
router.get("/github/sync",    getGitHubSync);
router.post("/github/sync",   syncGitHubRepos);
router.delete("/github/sync", removeGitHubSync);

// GitHub – live proxy (cached, no persistence)
router.get("/github/:username/repos", getGitHubRepos);

// LeetCode – persisted sync
router.get("/leetcode/sync",  getLeetCodeSync);
router.post("/leetcode/sync", syncLeetCode);

// LeetCode – live proxy (cached)
router.get("/leetcode/:username", getLeetCodeStats);

module.exports = router;
