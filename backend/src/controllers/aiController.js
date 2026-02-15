const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdfParse = require('pdf-parse');

// Initialize Gemini
const getGeminiModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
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
        message: 'Please provide resume text (minimum 50 characters)' 
      });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return res.status(500).json({ 
        message: 'Gemini API key is not configured. Please add GEMINI_API_KEY to your .env file.' 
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
    
    const analysis = JSON.parse(jsonStr);

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Resume analysis error:', error);
    
    if (error instanceof SyntaxError) {
      return res.status(500).json({ 
        message: 'Failed to parse AI response. Please try again.' 
      });
    }
    
    // Handle Gemini API quota/rate limit errors
    if (error.status === 429 || error.message?.includes('quota')) {
      return res.status(429).json({ 
        message: 'AI service is currently rate limited. Please try again in a few moments or check your Gemini API key quota.' 
      });
    }
    
    res.status(500).json({ 
      message: error.message || 'Failed to analyze resume' 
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
      return res.status(400).json({ message: 'Message is required' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return res.status(500).json({ 
        message: 'Gemini API key is not configured. Please add GEMINI_API_KEY to your .env file.' 
      });
    }

    const model = getGeminiModel();

    // Build conversation context
    let contextMessages = '';
    if (conversationHistory && conversationHistory.length > 0) {
      contextMessages = conversationHistory
        .slice(-10) // Keep last 10 messages for context
        .map(msg => `${msg.type === 'user' ? 'Student' : 'Assistant'}: ${msg.text}`)
        .join('\n');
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

${contextMessages ? `\nPrevious conversation:\n${contextMessages}\n` : ''}

Student's message: ${message}

Respond naturally as a helpful AI assistant:`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();

    res.json({
      success: true,
      data: {
        message: responseText,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Chat error:', error);
    
    // Handle Gemini API quota/rate limit errors
    if (error.status === 429 || error.message?.includes('quota')) {
      return res.status(429).json({ 
        message: 'AI assistant is currently rate limited. Please try again in a few moments or check your Gemini API key quota.' 
      });
    }
    
    res.status(500).json({ 
      message: error.message || 'Failed to get AI response' 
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
      return res.status(400).json({ message: 'Please upload a PDF file' });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const text = pdfData.text;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({ 
        message: 'Could not extract text from PDF. Make sure it is not an image-only PDF.' 
      });
    }

    res.json({
      success: true,
      data: {
        text: text.trim(),
        pages: pdfData.numpages,
        info: pdfData.info
      }
    });
  } catch (error) {
    console.error('PDF upload error:', error);
    res.status(500).json({ 
      message: 'Failed to process PDF file' 
    });
  }
};
