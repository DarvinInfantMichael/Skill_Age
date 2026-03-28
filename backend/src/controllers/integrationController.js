const axios = require("axios");

const ALFA_LEETCODE_API = "https://alfa-leetcode-api.onrender.com";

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

    res.json({ success: true, data: { profile, repos } });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ message: "GitHub user not found" });
    }
    if (error.response?.status === 403) {
      return res
        .status(429)
        .json({ message: "GitHub API rate limit exceeded" });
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

    res.json({
      success: true,
      data: {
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
      },
    });
  } catch (error) {
    console.error("LeetCode API error:", error.message);
    res.status(500).json({ message: "Failed to fetch LeetCode stats" });
  }
};
