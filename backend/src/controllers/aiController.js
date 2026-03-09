const { AzureOpenAI } = require("openai");
const pdfParse = require("pdf-parse");
const ragService = require("../services/ragService");
const axios = require("axios");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// Initialize Azure OpenAI
const getOpenAIClient = () => {
  return new AzureOpenAI({
    apiKey: process.env.AZURE_OPENAI_API_KEY,
    endpoint: process.env.AZURE_OPENAI_ENDPOINT,
    apiVersion: process.env.AZURE_OPENAI_API_VERSION || "2024-02-15-preview",
    deployment: process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4",
  });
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
    const userId = req.user && req.user.id ? req.user.id : null;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({
        message: "Please provide resume text (minimum 50 characters)",
      });
    }

    // Try Python AI Service first (RAG model)
    try {
      console.log(`Forwarding analyze-resume to Python AI service at ${AI_SERVICE_URL}...`);
      let studentContext = null;
      if (userId) {
        studentContext = await ragService.retrieveStudentContext(userId);
      }
      
      const pythonResponse = await axios.post(
        `${AI_SERVICE_URL}/analyze-resume`,
        {
          resume_text: resumeText,
          student_data: studentContext,
        },
        { timeout: 30000 }
      );

      if (pythonResponse.data && pythonResponse.data.success) {
        const analysis = normalizeAnalysis(pythonResponse.data.analysis);
        return res.json({
          success: true,
          data: analysis,
          meta: {
            parsedSuccessfully: true,
            source: "Python AI Service"
          },
        });
      }
    } catch (pythonError) {
      console.warn(
        "Python AI Service unavailable for analyze-resume, falling back to local:",
        pythonError.message
      );
    }

    if (
      !process.env.AZURE_OPENAI_API_KEY ||
      !process.env.AZURE_OPENAI_ENDPOINT
    ) {
      return res.status(500).json({
        message:
          "Azure OpenAI credentials are not configured. Please add AZURE_OPENAI_API_KEY and AZURE_OPENAI_ENDPOINT to your .env file.",
      });
    }

    const client = getOpenAIClient();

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

    const completion = await client.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an expert resume reviewer and career coach.",
        },
        { role: "user", content: prompt },
      ],
      model: process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4",
      temperature: 0.7,
      max_tokens: 2000,
    });

    const responseText = completion.choices[0].message.content;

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
 * @desc    Chat with AI assistant using RAG (Retrieval-Augmented Generation)
 * @route   POST /api/ai/chat
 * @access  Private
 */
exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;
    const userId = req.user.id; // From auth middleware

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ message: "Message is required" });
    }

    // Retrieve relevant student context using RAG service
    console.log("Retrieving student context for RAG...");
    const studentContext = await ragService.getRelevantContext(userId, message);

    // ── 1) Try Python AI Service FIRST (has vector DB + RAG pipeline) ──
    try {
      console.log(`Forwarding query to Python AI service at ${AI_SERVICE_URL}...`);
      const pythonResponse = await axios.post(
        `${AI_SERVICE_URL}/placement-guidance`,
        {
          user_id: userId,
          query: message,
          student_data: studentContext,
        },
        { timeout: 30000 }
      );

      if (pythonResponse.data && pythonResponse.data.success) {
        return res.json({
          success: true,
          data: {
            message: pythonResponse.data.guidance,
            timestamp: new Date().toISOString(),
            contextUsed: true,
            source: "Python AI Service (RAG)",
          },
        });
      }
    } catch (pythonError) {
      console.warn(
        "Python AI Service unavailable, falling back to Azure OpenAI:",
        pythonError.message
      );
    }

    // ── 2) Fallback: Azure OpenAI direct call ──
    if (
      !process.env.AZURE_OPENAI_API_KEY ||
      !process.env.AZURE_OPENAI_ENDPOINT
    ) {
      return res.status(500).json({
        message:
          "AI service is currently unavailable. Please try again later.",
      });
    }

    const client = getOpenAIClient();
    const contextString = ragService.generateContextString(
      studentContext,
      message,
    );

    let conversationMessages = "";
    if (conversationHistory && conversationHistory.length > 0) {
      conversationMessages = conversationHistory
        .slice(-8)
        .map(
          (msg) =>
            `${msg.type === "user" ? "Student" : "Assistant"}: ${msg.text}`,
        )
        .join("\n");
    }

    const systemPrompt = `You are SkillSage AI, a personalized academic and career assistant for college students.

IMPORTANT: You have access to the student's actual data below. Use this data to provide highly personalized, specific, and actionable responses. Reference their actual projects, grades, skills, applications, and assignments when relevant.

=== STUDENT'S DATA ===
${contextString}
=== END OF STUDENT'S DATA ===

Your capabilities:
1. **Personalized Career Guidance**: Use their actual skills, projects, and academic performance to suggest career paths and opportunities
2. **Placement Preparation**: Reference their applications and available placement drives to provide specific interview prep advice
3. **Academic Support**: Help with study plans based on their current courses and CGPA
4. **Skill Development**: Recommend skills to learn based on their goals and current skill set
5. **Project Ideas**: Suggest projects that build on their existing experience
6. **Resume & Interview Prep**: Use their actual projects and achievements to help craft better resumes
7. **Assignment Help**: Provide guidance on their pending assignments
8. **Learning Roadmaps**: Create personalized learning paths based on their background

Guidelines:
- **Be Specific**: Always reference their actual data
- **Be Actionable**: Provide concrete next steps
- **Be Encouraging**: Acknowledge their achievements and progress
- **Be Honest**: If they need improvement in areas, suggest it constructively
- Use markdown formatting for better readability
- Keep responses concise but informative (200-400 words)
- If you don't have specific data about something they ask, say so and provide general guidance

${conversationMessages ? `\nPrevious conversation:\n${conversationMessages}\n` : ""}

Student's current question: ${message}

Provide a personalized, helpful response based on their actual data:`;

    const completion = await client.chat.completions.create({
      messages: [{ role: "user", content: systemPrompt }],
      model: process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4",
      temperature: 0.8,
      max_tokens: 1500,
    });

    const responseText = completion.choices[0].message.content;

    res.json({
      success: true,
      data: {
        message: responseText,
        timestamp: new Date().toISOString(),
        contextUsed: contextString.length > 0,
        source: "Azure OpenAI Direct",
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

/**
 * @desc    Get personalized recommendations for student
 * @route   GET /api/ai/recommendations
 * @access  Private
 */
exports.getRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;

    // First try the Python AI service
    try {
      console.log(`Fetching recommendations from Python AI service at ${AI_SERVICE_URL}...`);
      const studentContext = await ragService.retrieveStudentContext(userId);
      const pythonResponse = await axios.post(`${AI_SERVICE_URL}/recommendations`, {
        user_id: userId,
        query: "Generate recommendations", // Dummy query for context
        student_data: studentContext
      });

      if (pythonResponse.data && pythonResponse.data.success) {
        return res.json({
          success: true,
          data: {
            recommendations: pythonResponse.data.recommendations,
            timestamp: new Date().toISOString(),
            source: "Python AI Service"
          },
        });
      }
    } catch (pythonError) {
      console.warn("Python AI Service unavailable for recommendations:", pythonError.message);
    }

    // Fallback to local Node logic
    const recommendations = await ragService.generateRecommendations(userId);

    res.json({
      success: true,
      data: {
        recommendations,
        timestamp: new Date().toISOString(),
        source: "Local Node Service (Fallback)"
      },
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    res.status(500).json({
      message: error.message || "Failed to generate recommendations",
    });
  }
};
