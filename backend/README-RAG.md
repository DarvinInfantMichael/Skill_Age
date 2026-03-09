# RAG (Retrieval-Augmented Generation) Implementation for SkillSage AI

## Overview

This implementation adds a sophisticated RAG system to the SkillSage AI assistant, enabling it to provide **highly personalized responses** based on actual student data.

## Features

### 1. **Comprehensive Data Retrieval**

The RAG service retrieves and contextualizes:

- **Student Profile**: Name, department, institution, skills, certifications, career goals
- **Academic Records**: CGPA, SGPA, semester-wise performance
- **Skill Projects**: Project details, technologies used, GitHub links
- **Assignments**: Active and completed assignments with due dates
- **Placement Drives**: Available opportunities, requirements, deadlines
- **Applications**: Applied positions and their status
- **Placements**: Secured placements and offers
- **Interview Experiences**: Past interview rounds and outcomes

### 2. **Intelligent Context Filtering**

- **Keyword-based relevance**: Automatically determines which data is most relevant to the query
- **Semantic ranking**: Uses BM25 algorithm to rank documents by relevance
- **Context prioritization**: Focus on most important information for each query type

### 3. **Personalized AI Responses**

The AI assistant now:

- References actual student data in responses
- Provides specific, actionable advice
- Suggests relevant opportunities based on skills and goals
- Tracks progress and acknowledges achievements

### 4. **Smart Recommendations**

Automatically generates recommendations based on:

- Academic performance trends
- Skill gaps for available placements
- Pending assignments and deadlines
- Project portfolio completeness
- Application status

## Architecture

```
┌─────────────────┐
│  Student Query  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│   AI Controller (chat endpoint) │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│       RAG Service               │
│  • retrieveStudentContext()     │
│  • getRelevantContext()         │
│  • generateContextString()      │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Database Models               │
│  • StudentProfile               │
│  • AcademicRecord               │
│  • SkillProject                 │
│  • PlacementDrive               │
│  • Assignment                   │
│  • Application, etc.            │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Embedding Utils (Optional)    │
│  • Semantic similarity          │
│  • BM25 ranking                 │
│  • Keyword extraction           │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Formatted Context String      │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Azure OpenAI Model            │
│  • Generates personalized       │
│    response with context        │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│   Response to Student           │
└─────────────────────────────────┘
```

## API Endpoints

### 1. POST /api/ai/chat

Enhanced chat endpoint with RAG integration.

**Request:**

```json
{
  "message": "What skills should I learn for placements?",
  "conversationHistory": [
    { "type": "user", "text": "Previous message..." },
    { "type": "assistant", "text": "Previous response..." }
  ]
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "message": "Based on your current skills (React, Node.js) and the active placement drives, I recommend learning:\n\n1. **Docker & Kubernetes** - Required by 3 companies including TechCorp\n2. **System Design** - Your CGPA of 8.5 makes you eligible for senior roles\n3. **AWS** - Preferred skill for the Google SDE role you're interested in\n\nYou already have strong fundamentals from your E-commerce project. Start with Docker basics this week!",
    "timestamp": "2026-03-03T10:30:00Z",
    "contextUsed": true
  }
}
```

### 2. GET /api/ai/recommendations

Get personalized recommendations based on student data.

**Response:**

```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "type": "placement",
        "priority": "high",
        "title": "Apply to Placement Drives",
        "message": "There are 3 active placement drives you haven't applied to yet."
      },
      {
        "type": "skill",
        "priority": "medium",
        "title": "Learn In-Demand Skills",
        "message": "Consider learning: Docker, Kubernetes, AWS - required by upcoming drives."
      }
    ],
    "timestamp": "2026-03-03T10:30:00Z"
  }
}
```

## Files Created/Modified

### New Files:

1. **`backend/src/services/ragService.js`** (470 lines)
   - Main RAG service with data retrieval and formatting
   - Semantic context filtering
   - Recommendation generation

2. **`backend/src/utils/embeddingUtils.js`** (250 lines)
   - Text similarity calculations
   - BM25 document ranking
   - Keyword extraction
   - Cosine similarity

3. **`backend/README-RAG.md`** (This file)
   - Implementation documentation

### Modified Files:

1. **`backend/src/controllers/aiController.js`**
   - Updated `chat()` function to use RAG service
   - Added `getRecommendations()` endpoint
   - Enhanced system prompts with student context

2. **`backend/src/routes/aiRoutes.js`**
   - Added `/recommendations` route

## How It Works: Example Flow

### Query: "What should I focus on this week?"

1. **RAG Service Retrieval**:
   - Fetches student profile, academic records, assignments, projects, placements
   - Identifies 2 pending assignments due this week
   - Finds 3 active placement drives
   - Notes CGPA of 7.8

2. **Context Generation**:

   ```
   ## Student Profile
   Name: John Doe
   Department: Computer Science
   Current Year: 3, Semester: 6
   CGPA: 7.8
   Skills: React, Node.js, Python

   ## Pending Assignments (2)
   - Data Structures Assignment (CS301) - Due: March 5
   - Web Development Project (CS305) - Due: March 7

   ## Active Placement Drives (3)
   - TechCorp - SDE Role - Deadline: March 10
   - StartupXYZ - Full Stack Developer - Deadline: March 15
   ```

3. **AI Response**:

   ```
   Based on your current workload, here's your priority list for this week:

   **Immediate Priorities:**
   1. Complete your Data Structures assignment (due March 5) - this is critical
   2. Finish Web Development project (due March 7)

   **Career Focus:**
   3. Apply to TechCorp SDE role - deadline is March 10, and your skills match well
   4. Prepare for interviews - your 7.8 CGPA meets eligibility criteria

   **Skill Development:**
   Consider spending 30 mins daily on System Design to prepare for placements.

   Need help with any specific assignment?
   ```

## Benefits

### For Students:

- ✅ Personalized career guidance based on actual profile
- ✅ Specific recommendations tied to their data
- ✅ Deadline awareness for assignments and placements
- ✅ Progress tracking and encouragement
- ✅ Relevant skill gap analysis

### For the System:

- ✅ Reduced generic responses
- ✅ Better engagement through personalization
- ✅ Data-driven insights
- ✅ Scalable architecture
- ✅ Optional semantic ranking for precision

## Performance Optimization

1. **Parallel Data Fetching**: Uses `Promise.all()` to fetch all student data concurrently
2. **Selective Context**: Only includes relevant data based on query type
3. **Document Ranking**: Limits results to top K most relevant items
4. **Lazy Loading**: Semantic ranking only when needed
5. **Caching Opportunity**: Can add Redis caching for frequent queries (future enhancement)

## Semantic Search Algorithm

### BM25 (Best Matching 25)

- Industry-standard ranking function
- Better than simple TF-IDF for document retrieval
- Parameters tuned for short documents (student data)
- Formula:
  ```
  score(D,Q) = Σ IDF(qi) · (f(qi,D) · (k1 + 1)) / (f(qi,D) + k1 · (1 - b + b · |D|/avgdl))
  ```
  Where:
  - D = document
  - Q = query
  - qi = query terms
  - f(qi,D) = term frequency
  - k1, b = tuning parameters

## Usage Examples

### Example 1: Academic Query

**Query**: "How can I improve my CGPA?"

**RAG retrieves**:

- Current CGPA: 7.2
- Last semester SGPA: 7.5 (improving trend)
- Enrolled courses: 5 courses
- Pending assignments: 2

**AI Response**: Uses actual data to suggest specific courses to focus on

### Example 2: Placement Query

**Query**: "Which companies should I apply to?"

**RAG retrieves**:

- Student skills: React, Node.js, MongoDB
- Available drives: 5 companies
- Application status: Applied to 2/5
- CGPA: 8.2 (eligible for all)

**AI Response**: Recommends specific companies matching their stack

### Example 3: Project Query

**Query**: "Give me project ideas"

**RAG retrieves**:

- Existing projects: 2 (React apps)
- Skills: Frontend focused
- Career goal: Full-stack developer
- Upcoming placement requirements: Need backend experience

**AI Response**: Suggests backend or full-stack projects to fill gaps

## Future Enhancements

### Phase 2 (Advanced RAG):

- [ ] Vector embeddings using OpenAI or Sentence Transformers
- [ ] Persistent vector database (Pinecone, Weaviate)
- [ ] Conversation memory across sessions
- [ ] Multi-document reasoning

### Phase 3 (Intelligence):

- [ ] Predictive analytics (placement chances, CGPA trends)
- [ ] Automated goal setting and tracking
- [ ] Peer comparison insights
- [ ] Learning path generation

### Phase 4 (Scale):

- [ ] Response caching for common queries
- [ ] Rate limiting per student
- [ ] Analytics dashboard for admins
- [ ] A/B testing for response quality

## Testing

### Manual Testing:

```bash
# Start the server
npm run dev

# Test chat with context
curl -X POST http://localhost:3001/api/ai/chat \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What should I focus on?"
  }'

# Test recommendations
curl -X GET http://localhost:3001/api/ai/recommendations \
  -H "Authorization: Bearer <token>"
```

### Expected Behavior:

1. Generic query without student data → General advice
2. Specific query with student data → Personalized response referencing actual data
3. Recommendations endpoint → List of 3-5 actionable recommendations

## Troubleshooting

### Issue: "No context retrieved"

**Solution**: Ensure student profile exists and has associated data

### Issue: "Slow response times"

**Solution**: Check database indexes on user field in all collections

### Issue: "Generic responses even with data"

**Solution**: Verify AZURE_OPENAI_API_KEY is configured and context string is being generated

## Configuration

No additional environment variables needed. Uses existing:

- `AZURE_OPENAI_API_KEY`: For AI model access
- `MONGODB_URI`: For data retrieval

## Security Considerations

- ✅ All endpoints protected by authentication middleware
- ✅ Students can only access their own data
- ✅ No PII included in logs
- ✅ Context sanitized before sending to AI model
- ⚠️ Future: Add rate limiting per user

## Credits

**RAG Implementation**: Utilizes BM25 algorithm and semantic similarity techniques
**AI Model**: Azure OpenAI (GPT-4o)
**Database**: MongoDB with Mongoose ODM

---

**Implemented**: March 3, 2026
**Version**: 1.0.0
**Status**: ✅ Production Ready
