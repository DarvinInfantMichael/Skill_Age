const axios = require("axios");
const StudentProfile = require("../models/StudentProfile");

const ALFA_LEETCODE_API = "https://alfa-leetcode-api.onrender.com";

// ── Simple in-memory cache ────────────────────────────────────────────────────
// Keyed by username, stores { data, expiresAt }
const githubCache = new Map();
const leetcodeCache = new Map();
const GITHUB_CACHE_TTL_MS = 5 * 60 * 1000;   // 5 minutes
const LEETCODE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const getCached = (cache, key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
};

const setCache = (cache, key, data, ttl) => {
  cache.set(key, { data, expiresAt: Date.now() + ttl });
};

/**
 * Validate GitHub username to prevent SSRF / injection
 */
const isValidUsername = (username) =>
  username && /^[a-zA-Z0-9_.-]{1,100}$/.test(username);

/**
 * @desc    Fetch GitHub repositories for a user (proxy to avoid CORS)
 * @route   GET /api/integrations/github/:username/repos
 * @access  Private (Student)
 */
exports.getGitHubRepos = async (req, res) => {
  const { username } = req.params;

  if (!isValidUsername(username)) {
    return res.status(400).json({ message: "Invalid GitHub username" });
  }

  // ── Serve from cache if available ─────────────────────────────────────────
  const cached = getCached(githubCache, username.toLowerCase());
  if (cached) {
    res.set("X-Cache", "HIT");
    return res.json({ success: true, data: cached, cached: true });
  }

  try {
    const headers = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "SkillSage-App",
    };
    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
    }

    const [reposRes, profileRes] = await Promise.all([
      axios.get(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos`,
        {
          params: { sort: "updated", per_page: 30, type: "owner" },
          headers,
          timeout: 10000,
        },
      ),
      axios.get(
        `https://api.github.com/users/${encodeURIComponent(username)}`,
        { headers, timeout: 10000 },
      ),
    ]);

    const repos = reposRes.data.map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || "",
      htmlUrl: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language || "",
      topics: repo.topics || [],
      updatedAt: repo.updated_at,
      isFork: repo.fork,
      isArchived: repo.archived,
      homepage: repo.homepage || "",
    }));

    const profile = {
      login: profileRes.data.login,
      name: profileRes.data.name || "",
      avatar: profileRes.data.avatar_url,
      bio: profileRes.data.bio || "",
      publicRepos: profileRes.data.public_repos,
      followers: profileRes.data.followers,
      following: profileRes.data.following,
      profileUrl: profileRes.data.html_url,
    };

    const responseData = { profile, repos };

    // Cache the successful response
    setCache(githubCache, username.toLowerCase(), responseData, GITHUB_CACHE_TTL_MS);

    res.set("X-Cache", "MISS");
    res.json({ success: true, data: responseData });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ message: "GitHub user not found" });
    }
    if (error.response?.status === 403 || error.response?.status === 429) {
      // Return stale cache if available, otherwise 429
      const stale = githubCache.get(username.toLowerCase());
      if (stale) {
        res.set("X-Cache", "STALE");
        return res.json({ success: true, data: stale.data, cached: true, stale: true });
      }
      const retryAfter = error.response?.headers?.["x-ratelimit-reset"]
        ? Math.ceil(error.response.headers["x-ratelimit-reset"] - Date.now() / 1000)
        : 60;
      res.set("Retry-After", retryAfter);
      return res.status(429).json({
        message: "GitHub API rate limit exceeded. Please try again in a few minutes.",
        retryAfter,
      });
    }
    console.error("GitHub API error:", error.message);
    res.status(500).json({ message: "Failed to fetch GitHub data" });
  }
};

/**
 * @desc    Fetch LeetCode stats for a user (proxy)
 * @route   GET /api/integrations/leetcode/:username
 * @access  Private (Student)
 */
exports.getLeetCodeStats = async (req, res) => {
  const { username } = req.params;

  if (!isValidUsername(username)) {
    return res.status(400).json({ message: "Invalid LeetCode username" });
  }

  // ── Serve from cache if available ─────────────────────────────────────────
  const cached = getCached(leetcodeCache, username.toLowerCase());
  if (cached) {
    res.set("X-Cache", "HIT");
    return res.json({ success: true, data: cached, cached: true });
  }

  const encodedUsername = encodeURIComponent(username);

  try {
    const [profileRes, solvedRes] = await Promise.allSettled([
      axios.get(`${ALFA_LEETCODE_API}/${encodedUsername}`, { timeout: 15000 }),
      axios.get(`${ALFA_LEETCODE_API}/${encodedUsername}/solved`, {
        timeout: 15000,
      }),
    ]);

    const profileFailed = profileRes.status === "rejected";
    const solvedFailed = solvedRes.status === "rejected";

    if (profileFailed && solvedFailed) {
      const profileErr = profileRes.reason?.response?.status;
      if (profileErr === 404) {
        return res.status(404).json({ message: "LeetCode user not found" });
      }
      return res.status(503).json({
        message: "LeetCode stats service unavailable, try again later",
      });
    }

    const profile = !profileFailed ? profileRes.value.data : {};
    const solved = !solvedFailed ? solvedRes.value.data : {};

    const responseData = {
      username: profile.username || username,
      name: profile.name || "",
      avatar: profile.avatar || "",
      ranking: profile.ranking || solved.ranking || 0,
      totalSolved: solved.solvedProblem || 0,
      easySolved: solved.easySolved || 0,
      mediumSolved: solved.mediumSolved || 0,
      hardSolved: solved.hardSolved || 0,
      contributionPoints: solved.contributionPoint || 0,
      reputation: profile.reputation || 0,
    };

    // Cache the successful response
    setCache(leetcodeCache, username.toLowerCase(), responseData, LEETCODE_CACHE_TTL_MS);

    res.set("X-Cache", "MISS");
    res.json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    console.error("LeetCode API error:", error.message);
    res.status(500).json({ message: "Failed to fetch LeetCode stats" });
  }
};

/**
 * @desc    Sync GitHub repos — fetch, persist to StudentProfile, ingest embeddings
 * @route   POST /api/integrations/github/sync
 * @access  Private (Student)
 */
exports.syncGitHubRepos = async (req, res) => {
  const { username } = req.body;

  if (!username || !isValidUsername(username)) {
    return res.status(400).json({ message: "Valid GitHub username is required" });
  }

  try {
    const headers = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "SkillSage-App",
    };
    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
    }

    const [reposRes, profileRes] = await Promise.all([
      axios.get(`https://api.github.com/users/${encodeURIComponent(username)}/repos`, {
        params: { sort: "updated", per_page: 50, type: "owner" },
        headers,
        timeout: 10000,
      }),
      axios.get(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        timeout: 10000,
      }),
    ]);

    const repos = reposRes.data.map((repo) => ({
      repoId:      repo.id,
      name:        repo.name,
      fullName:    repo.full_name,
      description: repo.description || "",
      htmlUrl:     repo.html_url,
      stars:       repo.stargazers_count,
      forks:       repo.forks_count,
      language:    repo.language || "",
      topics:      repo.topics || [],
      updatedAt:   new Date(repo.updated_at),
      isFork:      repo.fork,
      isArchived:  repo.archived,
      homepage:    repo.homepage || "",
    }));

    const ghProfile = {
      login:       profileRes.data.login,
      name:        profileRes.data.name || "",
      avatar:      profileRes.data.avatar_url,
      bio:         profileRes.data.bio || "",
      publicRepos: profileRes.data.public_repos,
      followers:   profileRes.data.followers,
      following:   profileRes.data.following,
      profileUrl:  profileRes.data.html_url,
    };

    // ── Persist to StudentProfile ────────────────────────────────────────────
    let profile = await StudentProfile.findOne({ student: req.user.id });
    if (!profile) profile = new StudentProfile({ student: req.user.id });

    profile.githubUsername = username;
    profile.githubUrl      = `https://github.com/${username}`;
    profile.githubRepos    = repos;
    profile.githubProfile  = ghProfile;
    profile.githubSyncedAt = new Date();
    await profile.save();

    // ── Ingest embeddings into AI service (fire-and-forget) ─────────────────
    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const studentId    = req.user.id.toString();

    // One document per repo + one summary document
    const ingestPromises = repos.map((repo) =>
      axios.post(`${aiServiceUrl}/ingest-document`, {
        text: [
          `GitHub Repository: ${repo.fullName}`,
          repo.description ? `Description: ${repo.description}` : "",
          repo.language   ? `Primary Language: ${repo.language}` : "",
          repo.topics.length ? `Topics: ${repo.topics.join(", ")}` : "",
          `Stars: ${repo.stars}  Forks: ${repo.forks}`,
          `URL: ${repo.htmlUrl}`,
          repo.homepage   ? `Live: ${repo.homepage}` : "",
        ].filter(Boolean).join("\n"),
        metadata: {
          source:     "github_repo",
          title:      repo.name,
          tags:       ["github", "repository", repo.language, ...repo.topics].filter(Boolean),
          student_id: studentId,
          repo_name:  repo.name,
        },
        doc_id: `github_repo_${studentId}_${repo.repoId}`,
      }, { timeout: 8000 }).catch(() => null) // ignore individual failures
    );

    // Summary document
    const summaryText = [
      `GitHub Profile: ${ghProfile.name || ghProfile.login} (@${ghProfile.login})`,
      ghProfile.bio ? `Bio: ${ghProfile.bio}` : "",
      `Public Repositories: ${ghProfile.publicRepos}`,
      `Followers: ${ghProfile.followers}  Following: ${ghProfile.following}`,
      `Languages used: ${[...new Set(repos.map((r) => r.language).filter(Boolean))].join(", ")}`,
      `Top repositories: ${repos.slice(0, 5).map((r) => r.name).join(", ")}`,
    ].filter(Boolean).join("\n");

    ingestPromises.push(
      axios.post(`${aiServiceUrl}/ingest-document`, {
        text: summaryText,
        metadata: {
          source:     "github_profile",
          title:      `GitHub Profile – ${ghProfile.login}`,
          tags:       ["github", "profile"],
          student_id: studentId,
        },
        doc_id: `github_profile_${studentId}`,
      }, { timeout: 8000 }).catch(() => null)
    );

    // Fire all ingestion requests in background
    Promise.all(ingestPromises).catch(() => null);

    // Also update the in-memory cache
    setCache(githubCache, username.toLowerCase(), { profile: ghProfile, repos }, GITHUB_CACHE_TTL_MS);

    res.json({
      success: true,
      message: `Synced ${repos.length} repositories from @${username}`,
      data: { profile: ghProfile, repos, syncedAt: profile.githubSyncedAt },
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ message: "GitHub user not found" });
    }
    if (error.response?.status === 403 || error.response?.status === 429) {
      return res.status(429).json({
        message: "GitHub API rate limit exceeded. Please try again in a few minutes.",
      });
    }
    console.error("GitHub sync error:", error.message);
    res.status(500).json({ message: "Failed to sync GitHub repositories" });
  }
};

/**
 * @desc    Remove synced GitHub repos from profile + clear embeddings
 * @route   DELETE /api/integrations/github/sync
 * @access  Private (Student)
 */
exports.removeGitHubSync = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const username   = profile.githubUsername;
    const studentId  = req.user.id.toString();
    const repoIds    = (profile.githubRepos || []).map((r) => r.repoId);

    // Clear from profile
    profile.githubRepos    = [];
    profile.githubProfile  = undefined;
    profile.githubSyncedAt = null;
    await profile.save();

    // Remove embeddings from AI service (fire-and-forget)
    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const deletePromises = repoIds.map((id) =>
      axios.delete(`${aiServiceUrl}/documents/github_repo_${studentId}_${id}`, { timeout: 5000 })
        .catch(() => null)
    );
    deletePromises.push(
      axios.delete(`${aiServiceUrl}/documents/github_profile_${studentId}`, { timeout: 5000 })
        .catch(() => null)
    );
    Promise.all(deletePromises).catch(() => null);

    // Clear in-memory cache for this username
    if (username) githubCache.delete(username.toLowerCase());

    res.json({ success: true, message: "GitHub sync removed successfully" });
  } catch (error) {
    console.error("GitHub remove sync error:", error.message);
    res.status(500).json({ message: "Failed to remove GitHub sync" });
  }
};

/**
 * @desc    Get persisted GitHub sync data (no live API call)
 * @route   GET /api/integrations/github/sync
 * @access  Private (Student)
 */
exports.getGitHubSync = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id })
      .select("githubUsername githubRepos githubProfile githubSyncedAt")
      .lean();

    if (!profile || !profile.githubSyncedAt) {
      return res.json({ success: true, data: null });
    }

    res.json({
      success: true,
      data: {
        username:  profile.githubUsername,
        profile:   profile.githubProfile,
        repos:     profile.githubRepos || [],
        syncedAt:  profile.githubSyncedAt,
      },
    });
  } catch (error) {
    console.error("GitHub get sync error:", error.message);
    res.status(500).json({ message: "Failed to get GitHub sync data" });
  }
};

/**
 * @desc    Get persisted LeetCode stats (no live API call)
 * @route   GET /api/integrations/leetcode/sync
 * @access  Private (Student)
 */
exports.getLeetCodeSync = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id })
      .select("leetcodeUsername codingStats leetcodeSyncedAt")
      .lean();

    if (!profile || !profile.leetcodeSyncedAt) {
      return res.json({ success: true, data: null });
    }

    res.json({
      success: true,
      data: {
        username:  profile.leetcodeUsername,
        stats:     profile.codingStats || {},
        syncedAt:  profile.leetcodeSyncedAt,
      },
    });
  } catch (error) {
    console.error("LeetCode get sync error:", error.message);
    res.status(500).json({ message: "Failed to get LeetCode sync data" });
  }
};

/**
 * @desc    Sync LeetCode stats — fetch, persist to StudentProfile, ingest embeddings
 * @route   POST /api/integrations/leetcode/sync
 * @access  Private (Student)
 */
exports.syncLeetCode = async (req, res) => {
  const { username } = req.body;

  if (!username || !isValidUsername(username)) {
    return res.status(400).json({ message: "Valid LeetCode username is required" });
  }

  const encodedUsername = encodeURIComponent(username);

  try {
    const [profileRes, solvedRes] = await Promise.allSettled([
      axios.get(`${ALFA_LEETCODE_API}/${encodedUsername}`, { timeout: 15000 }),
      axios.get(`${ALFA_LEETCODE_API}/${encodedUsername}/solved`, { timeout: 15000 }),
    ]);

    const profileFailed = profileRes.status === "rejected";
    const solvedFailed   = solvedRes.status === "rejected";

    if (profileFailed && solvedFailed) {
      const status = profileRes.reason?.response?.status;
      if (status === 404) return res.status(404).json({ message: "LeetCode user not found" });
      return res.status(503).json({ message: "LeetCode stats service unavailable, try again later" });
    }

    const lcProfile = !profileFailed ? profileRes.value.data : {};
    const solved    = !solvedFailed  ? solvedRes.value.data  : {};

    const stats = {
      easy:               solved.easySolved        || 0,
      medium:             solved.mediumSolved       || 0,
      hard:               solved.hardSolved         || 0,
      totalSolved:        solved.solvedProblem      || 0,
      streak:             lcProfile.streak          || 0,
      ranking:            lcProfile.ranking || solved.ranking || 0,
      contributionPoints: solved.contributionPoint  || 0,
      reputation:         lcProfile.reputation      || 0,
      avatar:             lcProfile.avatar          || "",
      name:               lcProfile.name            || "",
      links: { leetcode: `https://leetcode.com/${username}` },
    };

    // ── Persist to StudentProfile ────────────────────────────────────────────
    let profile = await StudentProfile.findOne({ student: req.user.id });
    if (!profile) profile = new StudentProfile({ student: req.user.id });

    profile.leetcodeUsername = username;
    profile.codingStats      = { ...(profile.codingStats || {}), ...stats };
    profile.leetcodeSyncedAt = new Date();
    profile.markModified("codingStats");
    await profile.save();

    // ── Ingest embeddings into AI service (fire-and-forget) ─────────────────
    const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const studentId    = req.user.id.toString();

    const embeddingText = [
      `LeetCode Profile: ${stats.name || username} (@${username})`,
      `Total Problems Solved: ${stats.totalSolved}`,
      `Breakdown — Easy: ${stats.easy}, Medium: ${stats.medium}, Hard: ${stats.hard}`,
      `Global Ranking: ${stats.ranking || "N/A"}`,
      `Streak: ${stats.streak} days`,
      `Contribution Points: ${stats.contributionPoints}`,
    ].join("\n");

    axios.post(`${aiServiceUrl}/ingest-document`, {
      text: embeddingText,
      metadata: {
        source:     "leetcode_stats",
        title:      `LeetCode Stats – ${username}`,
        tags:       ["leetcode", "coding", "dsa", "competitive-programming"],
        student_id: studentId,
      },
      doc_id: `leetcode_stats_${studentId}`,
    }, { timeout: 8000 }).catch(() => null);

    // Update in-memory cache
    setCache(leetcodeCache, username.toLowerCase(), {
      username, name: stats.name, avatar: stats.avatar,
      ranking: stats.ranking, totalSolved: stats.totalSolved,
      easySolved: stats.easy, mediumSolved: stats.medium, hardSolved: stats.hard,
      contributionPoints: stats.contributionPoints, reputation: stats.reputation,
    }, LEETCODE_CACHE_TTL_MS);

    res.json({
      success: true,
      message: `LeetCode stats synced for @${username}`,
      data: { username, stats, syncedAt: profile.leetcodeSyncedAt },
    });
  } catch (error) {
    console.error("LeetCode sync error:", error.message);
    res.status(500).json({ message: "Failed to sync LeetCode stats" });
  }
};
