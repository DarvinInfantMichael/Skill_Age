const { GoogleGenerativeAI } = require("@google/generative-ai");
const pdfParse = require("pdf-parse");

// Initialize Gemini
const getGeminiModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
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
 * @desc    Analyze resume text with Gemini AI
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

    if (
      !process.env.GEMINI_API_KEY ||
      process.env.GEMINI_API_KEY === "your_gemini_api_key_here"
    ) {
      return res.status(500).json({
        message:
          "Gemini API key is not configured. Please add GEMINI_API_KEY to your .env file.",
      });
    }

    const model = getGeminiModel();

    const prompt = `You are an expert resume reviewer and career coach. Analyze the following resume and provide a detailed evaluation.

RESUME:
"""
${resumeText}
"""

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{
  "overallScore": <number 0-100>,
  "scoreLabel": "<Excellent|Good|Average|Needs Improvement|Poor>",
  "sections": [
    {
      "name": "<section name like Contact Info, Summary, Experience, Education, Skills, Projects, Certifications>",
      "score": <number 0-100>,
      "status": "<complete|good|needs-work|missing>",
      "feedback": "<one sentence feedback>"
    }
  ],
  "atsScore": <number 0-100>,
  "suggestions": [
    {
      "type": "<critical|warning|info>",
      "title": "<short title>",
      "description": "<actionable advice in 1-2 sentences>",
      "impact": "<High|Medium|Low>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "keywords": {
    "found": ["<keyword1>", "<keyword2>"],
    "missing": ["<keyword1>", "<keyword2>"]
  },
  "summary": "<2-3 sentence overall assessment>"
}

Evaluate based on:
1. ATS compatibility (keywords, formatting, standard sections)
2. Content quality (action verbs, quantified achievements, relevance)
3. Structure (clear sections, proper organization, length appropriateness)
4. Skills presentation (technical skills, soft skills, certifications)
5. Overall impression for a recruiter

Be specific and actionable in your suggestions. Score honestly.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Extract JSON from the response (handle potential markdown wrapping)
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    }

    const parsed = parseJsonCandidates(jsonStr);
    const usedFallback = !parsed;
    const analysis = normalizeAnalysis(
      parsed,
      usedFallback
        ? "AI returned malformed JSON. Showing safe normalized fallback result."
        : undefined,
    );

    res.json({
      success: true,
      data: analysis,
      meta: {
        parsedSuccessfully: !usedFallback,
      },
    });
  } catch (error) {
    console.error("Resume analysis error:", error);

    // Handle Gemini API quota/rate limit errors
    if (error.status === 429 || error.message?.includes("quota")) {
      return res.status(429).json({
        message:
          "AI service is currently rate limited. Please try again in a few moments or check your Gemini API key quota.",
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
 * @desc    Chat with AI assistant
 * @route   POST /api/ai/chat
 * @access  Private
 */
exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ message: "Message is required" });
    }

    if (
      !process.env.GEMINI_API_KEY ||
      process.env.GEMINI_API_KEY === "your_gemini_api_key_here"
    ) {
      return res.status(500).json({
        message:
          "Gemini API key is not configured. Please add GEMINI_API_KEY to your .env file.",
      });
    }

    const model = getGeminiModel();

    // Build conversation context
    let contextMessages = "";
    if (conversationHistory && conversationHistory.length > 0) {
      contextMessages = conversationHistory
        .slice(-10) // Keep last 10 messages for context
        .map(
          (msg) =>
            `${msg.type === "user" ? "Student" : "Assistant"}: ${msg.text}`,
        )
        .join("\n");
    }

    const systemPrompt = `You are SkillSage AI, an expert academic and career assistant for college students. You help with:

1. Career guidance and job market insights
2. Skill development recommendations
3. Resume improvement tips
4. Interview preparation strategies
5. Study plans and academic advice
6. Project ideas and technical guidance
7. Placement preparation
8. Learning roadmaps for different career paths

Be helpful, encouraging, and specific in your responses. Use markdown formatting for lists and emphasis.
Keep responses concise but informative (max 300 words unless the student asks for detailed explanation).
If the student asks about technologies, provide real-world practical advice.

${contextMessages ? `\nPrevious conversation:\n${contextMessages}\n` : ""}

Student's message: ${message}

Respond naturally as a helpful AI assistant:`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();

    res.json({
      success: true,
      data: {
        message: responseText,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Chat error:", error);

    if (error.status === 429 || error.message?.includes("quota")) {
      return res.status(429).json({
        message:
          "AI assistant is currently rate limited. Please try again in a few moments or check your Gemini API key quota.",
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
 * @desc    Upload and extract text from PDF resume
 * @route   POST /api/ai/upload-resume
 * @access  Private
 */
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a PDF file" });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const text = pdfData.text;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({
        message:
          "Could not extract text from PDF. Make sure it is not an image-only PDF.",
      });
    }

    res.json({
      success: true,
      data: {
        text: text.trim(),
        pages: pdfData.numpages,
        info: pdfData.info,
      },
    });
  } catch (error) {
    console.error("PDF upload error:", error);

    if (
      error.message?.toLowerCase().includes("invalid") ||
      error.message?.toLowerCase().includes("format")
    ) {
      return res.status(400).json({
        message:
          "Invalid or corrupted PDF file. Please upload a valid text-based PDF.",
      });
    }

    res.status(500).json({
      message: "Failed to process PDF file",
    });
  }
};
