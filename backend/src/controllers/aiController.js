const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const axios = require("axios");
const AIChat = require("../models/AIChat");
const AIChatSession = require("../models/AIChatSession");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

const buildGatewayUserPayload = (req) => ({
  user_id: req.user.id,
  user_role: req.user.role,
  institution_id: req.user.institution || null,
});

const forwardToAIService = async (path, payload, timeout = 30000) => {
  return axios.post(`${AI_SERVICE_URL}${path}`, payload, { timeout });
};

const DEFAULT_RESUME_ANALYSIS = {
  overallScore: 0,
  scoreLabel: "Needs Improvement",
  sections: [],
  atsScore: 0,
  suggestions: [
    {
      type: "warning",
      title: "Retry analysis",
      description:
        "The AI response could not be parsed reliably. Please retry once after checking resume formatting.",
      impact: "Medium",
    },
  ],
  strengths: [],
  keywords: { found: [], missing: [] },
  summary:
    "Analysis completed with limited confidence due to malformed AI output.",
};

const toNumberInRange = (value, min, max, fallback) => {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return fallback;
  return Math.max(min, Math.min(max, Math.round(numberValue)));
};

const parseJsonCandidates = (text = "") => {
  const trimmed = text.trim();
  const candidates = [trimmed];

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    candidates.push(fencedMatch[1].trim());
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return null;
};

const normalizeAnalysis = (rawAnalysis, fallbackSummary) => {
  if (!rawAnalysis || typeof rawAnalysis !== "object") {
    return {
      ...DEFAULT_RESUME_ANALYSIS,
      summary: fallbackSummary || DEFAULT_RESUME_ANALYSIS.summary,
    };
  }

  const normalizedSections = Array.isArray(rawAnalysis.sections)
    ? rawAnalysis.sections
        .filter((section) => section && typeof section === "object")
        .map((section) => ({
          name: section.name || "Section",
          score: toNumberInRange(section.score, 0, 100, 0),
          status: ["complete", "good", "needs-work", "missing"].includes(
            section.status,
          )
            ? section.status
            : "needs-work",
          feedback: section.feedback || "Needs additional review.",
        }))
    : [];

  const normalizedSuggestions = Array.isArray(rawAnalysis.suggestions)
    ? rawAnalysis.suggestions
        .filter((suggestion) => suggestion && typeof suggestion === "object")
        .map((suggestion) => ({
          type: ["critical", "warning", "info"].includes(suggestion.type)
            ? suggestion.type
            : "info",
          title: suggestion.title || "Suggestion",
          description: suggestion.description || "No details provided.",
          impact: ["High", "Medium", "Low"].includes(suggestion.impact)
            ? suggestion.impact
            : "Medium",
        }))
    : [];

  return {
    overallScore: toNumberInRange(rawAnalysis.overallScore, 0, 100, 0),
    scoreLabel: rawAnalysis.scoreLabel || "Needs Improvement",
    sections: normalizedSections,
    atsScore: toNumberInRange(rawAnalysis.atsScore, 0, 100, 0),
    suggestions:
      normalizedSuggestions.length > 0
        ? normalizedSuggestions
        : DEFAULT_RESUME_ANALYSIS.suggestions,
    strengths: Array.isArray(rawAnalysis.strengths)
      ? rawAnalysis.strengths.filter(Boolean).slice(0, 8)
      : [],
    keywords: {
      found: Array.isArray(rawAnalysis.keywords?.found)
        ? rawAnalysis.keywords.found.filter(Boolean)
        : [],
      missing: Array.isArray(rawAnalysis.keywords?.missing)
        ? rawAnalysis.keywords.missing.filter(Boolean)
        : [],
    },
    summary:
      rawAnalysis.summary || fallbackSummary || DEFAULT_RESUME_ANALYSIS.summary,
  };
};

/**
 * @desc    Analyze resume text with Azure OpenAI
 * @route   POST /api/ai/analyze-resume
 * @access  Private
 */
exports.analyzeResume = async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({
        message: "Please provide resume text (minimum 50 characters)",
      });
    }

    try {
      console.log(
        `Forwarding analyze-resume to Python AI service at ${AI_SERVICE_URL}...`,
      );
      const pythonResponse = await forwardToAIService("/analyze-resume", {
        ...buildGatewayUserPayload(req),
        resume_text: resumeText,
      });

      if (pythonResponse.data && pythonResponse.data.success) {
        const analysis = normalizeAnalysis(pythonResponse.data.analysis);
        return res.json({
          success: true,
          data: analysis,
          meta: {
            parsedSuccessfully: true,
            source: "Python AI Service",
          },
        });
      }

      return res.status(502).json({
        message: "Python AI service returned an invalid resume analysis response.",
      });
    } catch (pythonError) {
      console.error(
        "Python AI Service unavailable for analyze-resume:",
        pythonError.message,
      );
      return res.status(503).json({
        message: "Python AI service is unavailable for resume analysis.",
      });
    }
  } catch (error) {
    console.error("Resume analysis error:", error);

    // Handle Azure OpenAI API quota/rate limit errors
    if (
      error.status === 429 ||
      error.message?.includes("quota") ||
      error.message?.includes("rate limit")
    ) {
      return res.status(429).json({
        message:
          "AI service is currently rate limited. Please try again in a few moments or check your Azure OpenAI quota.",
      });
    }

    if (
      error.status === 503 ||
      error.message?.toLowerCase().includes("unavailable")
    ) {
      return res.status(503).json({
        message:
          "AI service is temporarily unavailable. Please try again shortly.",
      });
    }

    res.status(500).json({
      message: error.message || "Failed to analyze resume",
    });
  }
};

/**
 * @desc    Analyze resume against job description for ATS compatibility
 * @route   POST /api/ai/analyze-resume-jd
 * @access  Private
 */
exports.analyzeResumeWithJD = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({
        message: "Please provide resume text (minimum 50 characters)",
      });
    }

    if (!jobDescription || jobDescription.trim().length < 50) {
      return res.status(400).json({
        message: "Please provide job description (minimum 50 characters)",
      });
    }

    try {
      console.log(
        `Forwarding JD analysis to Python AI service at ${AI_SERVICE_URL}...`,
      );
      const pythonResponse = await forwardToAIService("/analyze-resume-jd", {
        ...buildGatewayUserPayload(req),
        resume_text: resumeText,
        job_description: jobDescription,
      });

      if (pythonResponse.data && pythonResponse.data.success) {
        const analysis = normalizeJDAnalysis(pythonResponse.data.analysis);
        return res.json({
          success: true,
          data: analysis,
          meta: {
            parsedSuccessfully: true,
            source: "Python AI Service",
          },
        });
      }

      return res.status(502).json({
        message: "Python AI service returned an invalid JD analysis response.",
      });
    } catch (pythonError) {
      console.error(
        "Python AI Service unavailable for JD analysis:",
        pythonError.message,
      );
      return res.status(503).json({
        message: "Python AI service is unavailable for JD analysis.",
      });
    }
  } catch (error) {
    console.error("Resume-JD analysis error:", error);

    if (
      error.status === 429 ||
      error.message?.includes("quota") ||
      error.message?.includes("rate limit")
    ) {
      return res.status(429).json({
        message:
          "AI service is currently rate limited. Please try again in a few moments or check your Azure OpenAI quota.",
      });
    }

    if (
      error.status === 503 ||
      error.message?.toLowerCase().includes("unavailable")
    ) {
      return res.status(503).json({
        message:
          "AI service is temporarily unavailable. Please try again shortly.",
      });
    }

    res.status(500).json({
      message:
        error.message || "Failed to analyze resume against job description",
    });
  }
};

const normalizeJDAnalysis = (rawAnalysis, fallbackSummary) => {
  if (!rawAnalysis || typeof rawAnalysis !== "object") {
    return {
      overallMatch: 0,
      atsScore: 0,
      matchLabel: "Analysis Failed",
      keywordMatch: { found: [], missing: [], matchPercentage: 0 },
      skillsMatch: {
        matched: [],
        missing: [],
        recommended: [],
        matchPercentage: 0,
      },
      experienceMatch: { score: 0, feedback: "Unable to analyze" },
      educationMatch: { score: 0, feedback: "Unable to analyze" },
      suggestions: [],
      strengths: [],
      improvements: [],
      summary: fallbackSummary || "Analysis could not be completed.",
    };
  }

  return {
    overallMatch: toNumberInRange(rawAnalysis.overallMatch, 0, 100, 0),
    atsScore: toNumberInRange(rawAnalysis.atsScore, 0, 100, 0),
    matchLabel: rawAnalysis.matchLabel || "Analysis Complete",
    keywordMatch: {
      found: Array.isArray(rawAnalysis.keywordMatch?.found)
        ? rawAnalysis.keywordMatch.found.filter(Boolean)
        : [],
      missing: Array.isArray(rawAnalysis.keywordMatch?.missing)
        ? rawAnalysis.keywordMatch.missing.filter(Boolean)
        : [],
      matchPercentage: toNumberInRange(
        rawAnalysis.keywordMatch?.matchPercentage,
        0,
        100,
        0,
      ),
    },
    skillsMatch: {
      matched: Array.isArray(rawAnalysis.skillsMatch?.matched)
        ? rawAnalysis.skillsMatch.matched.filter(Boolean)
        : [],
      missing: Array.isArray(rawAnalysis.skillsMatch?.missing)
        ? rawAnalysis.skillsMatch.missing.filter(Boolean)
        : [],
      recommended: Array.isArray(rawAnalysis.skillsMatch?.recommended)
        ? rawAnalysis.skillsMatch.recommended.filter(Boolean)
        : [],
      matchPercentage: toNumberInRange(
        rawAnalysis.skillsMatch?.matchPercentage,
        0,
        100,
        0,
      ),
    },
    experienceMatch: {
      score: toNumberInRange(rawAnalysis.experienceMatch?.score, 0, 100, 0),
      feedback:
        rawAnalysis.experienceMatch?.feedback || "No feedback available",
    },
    educationMatch: {
      score: toNumberInRange(rawAnalysis.educationMatch?.score, 0, 100, 0),
      feedback: rawAnalysis.educationMatch?.feedback || "No feedback available",
    },
    suggestions: Array.isArray(rawAnalysis.suggestions)
      ? rawAnalysis.suggestions
          .filter((s) => s && typeof s === "object")
          .map((s) => ({
            type: ["critical", "warning", "info"].includes(s.type)
              ? s.type
              : "info",
            title: s.title || "Suggestion",
            description: s.description || "No details provided.",
            impact: ["High", "Medium", "Low"].includes(s.impact)
              ? s.impact
              : "Medium",
            priority: toNumberInRange(s.priority, 1, 10, 5),
          }))
          .sort((a, b) => b.priority - a.priority)
      : [],
    strengths: Array.isArray(rawAnalysis.strengths)
      ? rawAnalysis.strengths.filter(Boolean).slice(0, 8)
      : [],
    improvements: Array.isArray(rawAnalysis.improvements)
      ? rawAnalysis.improvements
          .filter((i) => i && typeof i === "object")
          .map((i) => ({
            section: i.section || "General",
            current: i.current || "Needs improvement",
            suggested: i.suggested || "Follow best practices",
            impact: ["High", "Medium", "Low"].includes(i.impact)
              ? i.impact
              : "Medium",
          }))
      : [],
    summary: rawAnalysis.summary || fallbackSummary || "Analysis completed.",
  };
};

/**
 * @desc    Chat with AI assistant using RAG (Retrieval-Augmented Generation)
 * @route   POST /api/ai/chat
 * @access  Private
 */
exports.chat = async (req, res) => {
  try {
    const { message, sessionId: requestedSessionId } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ message: "Message is required" });
    }

    // Find or create session
    let session;
    if (requestedSessionId) {
      session = await AIChatSession.findOne({
        _id: requestedSessionId,
        user: userId,
      });
    }

    if (!session) {
      // Find the most recent current session or create new
      session = await AIChatSession.findOne({
        user: userId,
        isCurrent: true,
      }).sort({ createdAt: -1 });

      if (!session) {
        session = await AIChatSession.create({
          user: userId,
          title: message.substring(0, 30) + (message.length > 30 ? "..." : ""),
          expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours
        });
      }
    }

    // Save user message to history
    await AIChat.create({
      user: userId,
      session: session._id,
      role: "user",
      content: message,
      expiresAt: session.expiresAt,
    });

    // Fetch conversation history for context replay from DB (last 15 messages)
    const history = await AIChat.find({ session: session._id })
      .sort({ createdAt: -1, _id: -1 })
      .limit(15)
      .lean();

    // Sort chronologically for the LLM context
    const formattedHistory = history.reverse().map((msg) => ({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content,
    }));

    console.log(
      `Forwarding query to Python AI service at ${AI_SERVICE_URL}...`,
    );
    const pythonResponse = await forwardToAIService("/placement-guidance", {
      ...buildGatewayUserPayload(req),
      query: message,
      messages: formattedHistory,
    });

    if (!pythonResponse.data || !pythonResponse.data.success) {
      return res.status(503).json({
        message: "Python AI service returned an invalid response.",
      });
    }

    const responseText = pythonResponse.data.guidance;

    // Save assistant message to database (linked to session)
    await AIChat.create({
      user: userId,
      session: session._id,
      role: "assistant",
      content: responseText,
      expiresAt: session.expiresAt,
    });

    return res.json({
      success: true,
      data: {
        message: responseText,
        sessionId: session._id,
        timestamp: new Date().toISOString(),
        contextUsed: true,
        source: "Python AI Service",
      },
    });
  } catch (error) {
    console.error("Chat error:", error);

    if (
      error.status === 429 ||
      error.message?.includes("quota") ||
      error.message?.includes("rate limit")
    ) {
      return res.status(429).json({
        message:
          "AI assistant is currently rate limited. Please try again in a few moments.",
      });
    }

    if (
      error.status === 503 ||
      error.message?.toLowerCase().includes("unavailable")
    ) {
      return res.status(503).json({
        message:
          "AI assistant is temporarily unavailable. Please try again shortly.",
      });
    }

    res.status(500).json({
      message: error.message || "Failed to get AI response",
    });
  }
};

/**
 * @desc    Upload and extract text from PDF/DOCX resume
 * @route   POST /api/ai/upload-resume
 * @access  Private
 */
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF or DOCX file",
      });
    }

    // Log for debugging
    console.log(
      `Processing PDF: ${req.file.originalname} (${req.file.size} bytes)`,
    );

    const isPdf =
      req.file.mimetype === "application/pdf" ||
      req.file.originalname.toLowerCase().endsWith(".pdf");

    let text = "";
    let pageCount = 1;

    if (isPdf) {
      // Parse PDF using pdf-parse v2 class API
      // getText() returns { text: string, total: number, pages: [...] }
      const parser = new PDFParse({ data: req.file.buffer, verbosity: 0 });
      const pdfData = await parser.getText();
      await parser.destroy();
      text = pdfData.text || "";
      pageCount = pdfData.total || 1;
    } else {
      // Parse DOCX files
      const docxData = await mammoth.extractRawText({
        buffer: req.file.buffer,
      });
      text = docxData.value || "";
      pageCount = 1;
    }

    if (!text || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message:
          "Could not extract text from PDF. Make sure it is not an image-only or scanned PDF.",
      });
    }

    console.log(`Successfully extracted ${text.length} characters from PDF`);

    res.json({
      success: true,
      data: {
        text: text.trim(),
        pages: pageCount,
        filename: req.file.originalname,
      },
    });
  } catch (error) {
    console.error("PDF upload error:", error);

    // Detailed error messages for different scenarios
    if (error.message?.toLowerCase().includes("invalid pdf")) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid PDF format. Please ensure the file is a valid PDF document.",
      });
    }

    if (error.message?.toLowerCase().includes("docx")) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid DOCX format. Please ensure the file is a valid Word document.",
      });
    }

    if (error.message?.toLowerCase().includes("encrypted")) {
      return res.status(400).json({
        success: false,
        message:
          "This PDF is password-protected. Please upload an unencrypted PDF.",
      });
    }

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message:
          "File size exceeds the 5MB limit. Please upload a smaller PDF.",
      });
    }

    res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to process PDF file. Please try a different file or contact support.",
    });
  }
};

/**
 * @desc    Get personalized recommendations for student
 * @route   GET /api/ai/recommendations
 * @access  Private
 */
exports.getRecommendations = async (req, res) => {
  try {
    try {
      console.log(
        `Fetching recommendations from Python AI service at ${AI_SERVICE_URL}...`,
      );
      const pythonResponse = await forwardToAIService("/recommendations", {
        ...buildGatewayUserPayload(req),
        query: "Generate recommendations",
      });

      if (pythonResponse.data && pythonResponse.data.success) {
        return res.json({
          success: true,
          data: {
            recommendations: pythonResponse.data.recommendations,
            timestamp: new Date().toISOString(),
            source: "Python AI Service",
          },
        });
      }

      return res.status(502).json({
        message: "Python AI service returned an invalid recommendations response.",
      });
    } catch (pythonError) {
      console.error(
        "Python AI Service unavailable for recommendations:",
        pythonError.message,
      );
      return res.status(503).json({
        message: "Python AI service is unavailable for recommendations.",
      });
    }
  } catch (error) {
    console.error("Recommendations error:", error);
    res.status(500).json({
      message: error.message || "Failed to generate recommendations",
    });
  }
};

/**
 * @desc    Get AI Chat History
 * @route   GET /api/ai/chat-history
 * @access  Private
 */
exports.getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    const userId = req.user.id;

    let query = { user: userId };

    if (sessionId) {
      query.session = sessionId;
    } else {
      // Find the most recent session
      const latestSession = await AIChatSession.findOne({ user: userId }).sort({
        createdAt: -1,
      });
      if (!latestSession) {
        return res.json({ success: true, data: [] });
      }
      query.session = latestSession._id;
    }

    const history = await AIChat.find(query)
      .sort({ createdAt: 1, _id: 1 })
      .limit(100);

    res.json({
      success: true,
      data: history.map((chat) => ({
        type: chat.role === "user" ? "user" : "bot",
        text: chat.content,
        time: new Date(chat.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        timestamp: chat.timestamp,
      })),
    });
  } catch (error) {
    console.error("Chat history error:", error);
    res.status(500).json({ message: "Failed to fetch chat history" });
  }
};

/**
 * @desc    Clear AI Chat History
 * @route   DELETE /api/ai/chat-history
 * @access  Private
 */
exports.clearChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (sessionId) {
      await AIChat.deleteMany({ session: sessionId, user: req.user.id });
      await AIChatSession.deleteOne({ _id: sessionId, user: req.user.id });
    } else {
      await AIChat.deleteMany({ user: req.user.id });
      await AIChatSession.deleteMany({ user: req.user.id });
    }
    res.json({
      success: true,
      message: "History cleared successfully",
    });
  } catch (error) {
    console.error("Clear chat history error:", error);
    res.status(500).json({ message: "Failed to clear history" });
  }
};

/**
 * @desc    Start a New Chat session
 * @route   POST /api/ai/new-chat
 * @access  Private
 */
exports.newChat = async (req, res) => {
  try {
    const userId = req.user.id;

    // Mark previous sessions as not current
    await AIChatSession.updateMany(
      { user: userId, isCurrent: true },
      { isCurrent: false },
    );

    // Create new session
    const session = await AIChatSession.create({
      user: userId,
      title: "New Conversation",
      expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours
      isCurrent: true,
    });

    res.json({
      success: true,
      data: {
        sessionId: session._id,
        title: session.title,
      },
    });
  } catch (error) {
    console.error("New chat session error:", error);
    res.status(500).json({ message: "Failed to start new conversation" });
  }
};

/**
 * @desc    Get AI Chat Sessions
 * @route   GET /api/ai/sessions
 * @access  Private
 */
exports.getSessions = async (req, res) => {
  try {
    const userId = req.user.id;
    const sessions = await AIChatSession.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      data: sessions.map((s) => ({
        id: s._id,
        title: s.title,
        isCurrent: s.isCurrent,
        timestamp: s.createdAt,
        expiresAt: s.expiresAt,
      })),
    });
  } catch (error) {
    console.error("Get sessions error:", error);
    res.status(500).json({ message: "Failed to fetch conversation history" });
  }
};

/**
 * @desc    Update chat session title
 * @route   PATCH /api/ai/sessions/:sessionId/title
 * @access  Private
 */
exports.updateSessionTitle = async (req, res) => {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;
    const { title } = req.body;

    if (!title || typeof title !== "string") {
      return res.status(400).json({ message: "Title is required" });
    }

    const cleanTitle = title.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 80) {
      return res
        .status(400)
        .json({ message: "Title must be between 3 and 80 characters" });
    }

    const session = await AIChatSession.findOneAndUpdate(
      { _id: sessionId, user: userId },
      { title: cleanTitle },
      { new: true },
    );

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json({
      success: true,
      data: {
        id: session._id,
        title: session.title,
        isCurrent: session.isCurrent,
        expiresAt: session.expiresAt,
      },
    });
  } catch (error) {
    console.error("Update session title error:", error);
    res.status(500).json({ message: "Failed to update session title" });
  }
};
