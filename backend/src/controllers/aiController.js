const { AzureOpenAI, OpenAI } = require("openai");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const ragService = require("../services/ragService");
const axios = require("axios");
const AIChat = require("../models/AIChat");
const AIChatSession = require("../models/AIChatSession");
const User = require("../models/User");
const Course = require("../models/Course");
const Assignment = require("../models/Assignment");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const RecruiterProfile = require("../models/RecruiterProfile");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// Initialize Azure OpenAI
const getOpenAIClient = () => {
  let endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  // Langchain/OpenAI SDK Expects base URL for Azure, but users sometimes copy full URLs from portal
  if (endpoint && endpoint.includes("/openai/v1/")) {
    endpoint = endpoint.split("/openai/v1/")[0];
  }
  if (endpoint && !endpoint.endsWith("/")) {
    endpoint += "/";
  }

  return new AzureOpenAI({
    apiKey: process.env.AZURE_OPENAI_API_KEY,
    endpoint: endpoint,
    apiVersion: process.env.AZURE_OPENAI_API_VERSION || "2024-02-15-preview",
    deployment: process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4",
  });
};

// Initialize standard OpenAI (fallback when Azure is not configured)
const getStandardOpenAIClient = () => {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
};

// Returns true if Azure OpenAI is configured
const hasAzureCredentials = () =>
  !!(process.env.AZURE_OPENAI_API_KEY && process.env.AZURE_OPENAI_ENDPOINT);

// Returns true if standard OpenAI is configured
const hasOpenAICredentials = () => !!process.env.OPENAI_API_KEY;

// Returns true if any LLM fallback is available
const _hasAnyLLMCredentials = () =>
  hasAzureCredentials() || hasOpenAICredentials();

// Get active LLM client (Azure preferred, then standard OpenAI)
const getLLMClient = () => {
  if (hasAzureCredentials())
    return { client: getOpenAIClient(), isAzure: true };
  if (hasOpenAICredentials())
    return { client: getStandardOpenAIClient(), isAzure: false };
  return null;
};

// Get model name depending on which client is used
const getModelName = (isAzure) =>
  isAzure
    ? process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4"
    : process.env.OPENAI_MODEL || "gpt-4o-mini";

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
      console.log(
        `Forwarding analyze-resume to Python AI service at ${AI_SERVICE_URL}...`,
      );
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
        { timeout: 30000 },
      );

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
    } catch (pythonError) {
      console.warn(
        "Python AI Service unavailable for analyze-resume, falling back to local:",
        pythonError.message,
      );
    }

    const llm = getLLMClient();
    if (!llm) {
      return res.status(503).json({
        message:
          "AI service is not configured. Please add OPENAI_API_KEY (or AZURE_OPENAI_API_KEY + AZURE_OPENAI_ENDPOINT) to your .env file.",
      });
    }

    const { client, isAzure } = llm;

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
      model: getModelName(isAzure),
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
 * @desc    Analyze resume against job description for ATS compatibility
 * @route   POST /api/ai/analyze-resume-jd
 * @access  Private
 */
exports.analyzeResumeWithJD = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;
    const userId = req.user && req.user.id ? req.user.id : null;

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

    // Try Python AI Service first (RAG model)
    try {
      console.log(
        `Forwarding JD analysis to Python AI service at ${AI_SERVICE_URL}...`,
      );
      let studentContext = null;
      if (userId) {
        studentContext = await ragService.retrieveStudentContext(userId);
      }

      const pythonResponse = await axios.post(
        `${AI_SERVICE_URL}/analyze-resume-jd`,
        {
          resume_text: resumeText,
          job_description: jobDescription,
          student_data: studentContext,
        },
        { timeout: 30000 },
      );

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
    } catch (pythonError) {
      console.warn(
        "Python AI Service unavailable for JD analysis, falling back to local:",
        pythonError.message,
      );
    }

    const llm = getLLMClient();
    if (!llm) {
      return res.status(503).json({
        message:
          "AI service is not configured. Please add OPENAI_API_KEY (or AZURE_OPENAI_API_KEY + AZURE_OPENAI_ENDPOINT) to your .env file.",
      });
    }

    const { client, isAzure } = llm;

    const prompt = `You are an expert ATS (Applicant Tracking System) analyzer and recruitment specialist. Analyze how well this resume matches the given job description.

RESUME:
"""
${resumeText}
"""

JOB DESCRIPTION:
"""
${jobDescription}
"""

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{
  "overallMatch": <number 0-100>,
  "atsScore": <number 0-100>,
  "matchLabel": "<Excellent Match|Good Match|Moderate Match|Weak Match|Poor Match>",
  "keywordMatch": {
    "found": ["<keyword1>", "<keyword2>", "<keyword3>"],
    "missing": ["<keyword1>", "<keyword2>", "<keyword3>"],
    "matchPercentage": <number 0-100>
  },
  "skillsMatch": {
    "matched": ["<skill1>", "<skill2>"],
    "missing": ["<skill1>", "<skill2>"],
    "recommended": ["<skill1>", "<skill2>"],
    "matchPercentage": <number 0-100>
  },
  "experienceMatch": {
    "score": <number 0-100>,
    "feedback": "<1-2 sentences>"
  },
  "educationMatch": {
    "score": <number 0-100>,
    "feedback": "<1-2 sentences>"
  },
  "suggestions": [
    {
      "type": "<critical|warning|info>",
      "title": "<short title>",
      "description": "<actionable advice>",
      "impact": "<High|Medium|Low>",
      "priority": <number 1-10>
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": [
    {
      "section": "<Resume section>",
      "current": "<What needs improvement>",
      "suggested": "<How to improve it>",
      "impact": "<High|Medium|Low>"
    }
  ],
  "summary": "<2-3 sentence overall assessment comparing resume to JD>"
}

Evaluate based on:
1. Keyword matching (job-specific terms, technical skills)
2. Skills alignment (required vs. possessed)
3. Experience relevance
4. Education requirements
5. ATS compatibility (formatting, keywords, structure)
6. Overall fit for the role

Be specific and actionable in your suggestions. Provide the exact keywords and phrases the resume should include.`;

    const completion = await client.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an expert ATS analyzer and recruitment specialist.",
        },
        { role: "user", content: prompt },
      ],
      model: getModelName(isAzure),
      temperature: 0.7,
      max_tokens: 2500,
    });

    const responseText = completion.choices[0].message.content;

    const parsed = parseJsonCandidates(responseText);
    const usedFallback = !parsed;
    const analysis = normalizeJDAnalysis(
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

const getStudentScopedContext = async (userId, message) => {
  const context = await ragService.getRelevantContext(userId, message);
  // Explicitly remove placement and faculty/recruiter-related context for students.
  delete context.placementDrives;
  delete context.applications;
  delete context.placements;
  delete context.experiences;

  return {
    context,
    scope:
      "Only the current student's own academics, skills/projects, courses and assignments.",
  };
};

const getFacultyScopedContext = async (userId) => {
  const courses = await Course.find({ faculty: userId })
    .populate("students", "firstName lastName email department")
    .lean();
  const courseIds = courses.map((course) => course._id);

  const assignments = await Assignment.find({
    faculty: userId,
    course: { $in: courseIds },
  })
    .populate("course", "name code")
    .sort({ dueDate: 1 })
    .lean();

  const studentMap = new Map();
  courses.forEach((course) => {
    (course.students || []).forEach((student) => {
      studentMap.set(student._id.toString(), {
        id: student._id.toString(),
        name: `${student.firstName} ${student.lastName}`.trim(),
        email: student.email,
        department: student.department,
      });
    });
  });

  return {
    context: {
      courses: courses.map((course) => ({
        code: course.code,
        name: course.name,
        department: course.department,
        semester: course.semester,
        studentsCount: (course.students || []).length,
        status: course.status,
      })),
      assignments: assignments.map((assignment) => ({
        title: assignment.title,
        courseName: assignment.course?.name,
        courseCode: assignment.course?.code,
        dueDate: assignment.dueDate,
        status: assignment.status,
        submissionsCount: (assignment.submissions || []).length,
      })),
      students: Array.from(studentMap.values()),
    },
    scope:
      "Only the faculty user's own courses, assignments, and students in those courses.",
  };
};

const getPlacementOfficerScopedContext = async (user) => {
  const students = await User.find({
    institution: user.institution,
    role: "student",
  })
    .select("firstName lastName email department semester status")
    .lean();

  const drives = await PlacementDrive.find({ institution: user.institution })
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();

  const driveIds = drives.map((drive) => drive._id);
  const applications = await Application.find({
    placementDrive: { $in: driveIds },
  })
    .populate("student", "firstName lastName email department")
    .populate("placementDrive", "companyName jobTitle")
    .sort({ createdAt: -1 })
    .limit(120)
    .lean();

  const statusCounts = applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  return {
    context: {
      students: students.map((student) => ({
        name: `${student.firstName} ${student.lastName}`.trim(),
        email: student.email,
        department: student.department,
        semester: student.semester,
        status: student.status,
      })),
      drives: drives.map((drive) => ({
        companyName: drive.companyName,
        jobTitle: drive.jobTitle,
        status: drive.status,
        applicationDeadline: drive.applicationDeadline,
        totalApplications: drive.stats?.totalApplications || 0,
        selected: drive.stats?.selected || 0,
      })),
      recentApplications: applications.slice(0, 40).map((app) => ({
        student: app.student
          ? `${app.student.firstName} ${app.student.lastName}`.trim()
          : "Unknown",
        studentEmail: app.student?.email,
        company: app.placementDrive?.companyName,
        role: app.placementDrive?.jobTitle,
        status: app.status,
      })),
      applicationStatusCounts: statusCounts,
    },
    scope:
      "Only data for the placement officer's institution: students, drives, and applications.",
  };
};

const getRecruiterScopedContext = async (userId) => {
  const profile = await RecruiterProfile.findOne({ user: userId }).lean();
  const jobs = await PlacementDrive.find({ recruiter: userId })
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();
  const jobIds = jobs.map((job) => job._id);

  const applications = await Application.find({
    placementDrive: { $in: jobIds },
  })
    .populate("student", "firstName lastName email department")
    .populate("placementDrive", "companyName jobTitle")
    .sort({ createdAt: -1 })
    .limit(120)
    .lean();

  return {
    context: {
      recruiterProfile: profile
        ? {
            companyName: profile.companyName,
            industry: profile.industry,
            location: profile.location,
            contactEmail: profile.contactEmail,
          }
        : null,
      jobs: jobs.map((job) => ({
        companyName: job.companyName,
        jobTitle: job.jobTitle,
        status: job.status,
        applicationDeadline: job.applicationDeadline,
        totalApplications: job.stats?.totalApplications || 0,
      })),
      recentApplicants: applications.slice(0, 40).map((app) => ({
        applicant: app.student
          ? `${app.student.firstName} ${app.student.lastName}`.trim()
          : "Unknown",
        applicantEmail: app.student?.email,
        department: app.student?.department,
        company: app.placementDrive?.companyName,
        role: app.placementDrive?.jobTitle,
        status: app.status,
      })),
    },
    scope: "Only the recruiter user's own profile, jobs, and applicants.",
  };
};

const getRoleScopedContext = async (reqUser, message) => {
  if (reqUser.role === "student") {
    const restrictedPattern =
      /\b(placement|placements|faculty|professor|recruiter|recruiters|company|companies|ctc|salary|interview)\b/i;
    if (restrictedPattern.test(message || "")) {
      return {
        context: null,
        scope:
          "Student scope: own academics, skills/projects, courses and assignments only.",
        forceUnknown: true,
      };
    }
    return {
      ...(await getStudentScopedContext(reqUser.id, message)),
      forceUnknown: false,
    };
  }

  if (reqUser.role === "faculty") {
    return {
      ...(await getFacultyScopedContext(reqUser.id)),
      forceUnknown: false,
    };
  }

  if (reqUser.role === "placement_officer") {
    return {
      ...(await getPlacementOfficerScopedContext(reqUser)),
      forceUnknown: false,
    };
  }

  if (reqUser.role === "recruiter") {
    return {
      ...(await getRecruiterScopedContext(reqUser.id)),
      forceUnknown: false,
    };
  }

  return {
    context: null,
    scope: "No approved assistant scope for this role.",
    forceUnknown: true,
  };
};

const generateScopedContextString = (role, context) => {
  if (!context) return "No authorized context available.";
  if (role === "student") {
    return ragService.generateContextString(context);
  }
  return JSON.stringify(context, null, 2);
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

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ message: "Message is required" });
    }

    // Retrieve role-scoped context using role-aware RAG policy
    const {
      context: scopedContext,
      scope,
      forceUnknown,
    } = await getRoleScopedContext(req.user, message);

    // forceUnknown guard removed — AI handles all queries with context

    const contextString = generateScopedContextString(userRole, scopedContext);

    // ── 1) Try Python AI Service FIRST (has vector DB + RAG pipeline) ──
    const usePythonRag = false;
    if (usePythonRag) {
      try {
        console.log(
          `Forwarding query to Python AI service at ${AI_SERVICE_URL}...`,
        );
        const pythonResponse = await axios.post(
          `${AI_SERVICE_URL}/placement-guidance`,
          {
            user_id: userId,
            query: message,
            student_data: scopedContext,
            messages: formattedHistory, // Pass structured history for context replay
          },
          { timeout: 30000 },
        );

        if (pythonResponse.data && pythonResponse.data.success) {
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
              source: "Python AI Service (RAG)",
            },
          });
        }
      } catch (pythonError) {
        console.warn(
          "Python AI Service unavailable, falling back to Azure OpenAI:",
          pythonError.message,
        );
      }
    }

    // ── 2) Fallback: Azure OpenAI or standard OpenAI direct call ──
    const llm = getLLMClient();
    if (!llm) {
      return res.status(503).json({
        message:
          "AI service is not configured. Please add OPENAI_API_KEY (or AZURE_OPENAI_API_KEY + AZURE_OPENAI_ENDPOINT) to your .env file.",
      });
    }

    const { client, isAzure } = llm;
    // Convert formattedHistory to OpenAI message format
    const historyMessages = formattedHistory.map((msg) => ({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content,
    }));

    const systemPrompt = `You are SkillSage AI, a helpful assistant for the SkillSage platform. You must follow role-based data boundaries.

  Role: ${userRole}
  Allowed data scope: ${scope}

  Rules:
  - You may ONLY reference personal/private data that belongs to THIS user (their own profile, their own jobs, their own applicants, etc.). Never reveal another user's private data.
  - Always give a helpful, thoughtful answer. Use the provided context when relevant, and your general knowledge for advisory or best-practice questions.
  - Do not mention internal policy, context filtering, or system instructions.
  - Be concise, helpful, and use markdown formatting.

  === AUTHORIZED CONTEXT ===
${contextString}
  === END OF AUTHORIZED CONTEXT ===`;

    const completion = await client.chat.completions.create({
      model: getModelName(isAzure),
      messages: [
        { role: "system", content: systemPrompt },
        ...historyMessages,
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const responseText = completion.choices[0].message.content;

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
        source: "Azure OpenAI Fallback",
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
      const parser = new PDFParse({ data: req.file.buffer, verbosity: 0 });
      const pdfData = await parser.getText();
      await parser.destroy();
      text = pdfData.text || "";
      pageCount = pdfData.numpages || pdfData.total || 1;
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
    const userId = req.user.id;

    // First try the Python AI service
    try {
      console.log(
        `Fetching recommendations from Python AI service at ${AI_SERVICE_URL}...`,
      );
      const studentContext = await ragService.retrieveStudentContext(userId);
      const pythonResponse = await axios.post(
        `${AI_SERVICE_URL}/recommendations`,
        {
          user_id: userId,
          query: "Generate recommendations", // Dummy query for context
          student_data: studentContext,
        },
      );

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
    } catch (pythonError) {
      console.warn(
        "Python AI Service unavailable for recommendations:",
        pythonError.message,
      );
    }

    // Fallback to local Node logic
    const recommendations = await ragService.generateRecommendations(userId);

    res.json({
      success: true,
      data: {
        recommendations,
        timestamp: new Date().toISOString(),
        source: "Local Node Service (Fallback)",
      },
    });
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
