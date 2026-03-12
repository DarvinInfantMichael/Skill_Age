Project Name: SkillSage AI: AI-Powered Skill Intelligence, Placement & Job Recommendation Platform

Target Audience: College students, placement cells, and tech recruiters

1.⁠ ⁠The Real Problem

Let's be honest about how broken the college placement process is right now. Most students learn their core skills outside the classroom. They practice on coding platforms, build side projects, push code to GitHub, and watch tutorials. But when it comes time for placements, almost none of that daily effort is easily visible. Colleges usually only track academic grades, which don't really reflect a student's actual development skills or problem-solving ability.

On the flip side, recruiters are drowning in resumes that all look exactly the same. Everyone claims they know React, Python, or Java, but paper resumes don't prove actual competency. This leads to a huge mismatch: good students get rejected because their resume didn't have the exact right keywords, and companies waste time interviewing people who can't actually write code. We need a way to verify real skills and match them to what the tech industry actually wants.

2.⁠ ⁠Our Solution: SkillSage AI

SkillSage AI is designed to fix this exact gap. We are shifting away from the traditional, static resume and moving toward a system that actually proves what you can do. By pulling in data from a student's coding practice, project repositories, and assessment scores, we build a live employability profile.

Instead of students just blindly applying to hundreds of jobs and getting ghosted, SkillSage acts like a smart career mentor. It analyzes their current skill level, compares it to live job market descriptions, and tells them exactly what roles they fit into. If they have a skill gap, it gives them a clear, step-by-step roadmap to fix it before the interview season starts.

3.⁠ ⁠How We Are Building It (The Tech & Logic)

The Skill Graph: We aren't doing simple keyword matching. We are building a relationship map for tech skills. For example, the system understands that if a student is good at JavaScript and React, they have a solid foundation to pick up Next.js quickly. It maps out these transferable skills so candidates aren't filtered out unfairly by rigid tracking systems.
RAG-Based Job Matching: We use Retrieval-Augmented Generation to read and deeply understand company job descriptions. Then, we compare the job's actual needs against the student's verified skills. Instead of just giving a random score, the AI explains the match: "You are an 80% fit for this Full Stack role, but you need to brush up on database indexing to pass their usual tech interview."
Tracking Real Readiness: We use a custom scoring model that looks at consistency. Did the student cram for a week, or have they been coding consistently for six months? Have they built actual full-stack web apps, or just cloned a tutorial? This real-world data creates a true Placement Readiness Score.
4.⁠ ⁠Main Features

Smart Job Matching: Recommends specific companies and roles based on actual technical strengths, not just buzzwords.
Clear Learning Roadmaps: If a user wants to be a MERN stack developer, the platform highlights exactly what they are missing—like maybe they need to learn automation testing or API security—and suggests the best way to learn it.
Honest Resume Auditing: An AI checker that reviews a student's resume against their actual project data to stop "skill inflation" and format it perfectly for company Applicant Tracking Systems (ATS).
College Placement Dashboards: A clean UI for college placement officers to easily see which students are interview-ready and who might need extra help before hiring companies visit the campus.
5.⁠ ⁠Technology Stack & Implementation Concept

To build this for the hackathon, we plan to use a modern, fast tech stack. The frontend will be built out using React and Tailwind CSS to keep the interface clean, fast, and responsive. We will handle the backend logic, user profiles, and database routing with Node.js. For the AI and recommendation features, we will integrate Python-based data processing and hook into LLM APIs to handle the natural language parsing of job descriptions and resumes. This setup allows us to move incredibly fast while building an architecture that scales.

6.⁠ ⁠The Final Impact

SkillSage AI takes the guesswork out of getting hired. For students, it means every single hour they spend coding actually counts toward their career. For colleges, it means better placement rates and actionable data. And for recruiters, it means they get a verified list of candidates who can actually do the job from day one. Ultimately, we are building a highly scalable bridge between learning to code and actually getting paid to code.

this is what i gave as my project idea ...and below is what the readme of my current level of project..compare above project idea and below project overview and tell what are all i have not done and what are all i have done extra...compare side by side

## Project Overview

**SkillSage AI** is an AI-powered academic and placement readiness intelligence platform that bridges the gap between academic evaluation and industry employability — serving students, institutions, and recruiters through unified data aggregation and LLM + RAG-driven career guidance.

---

## Novelty

### 1. Placement Readiness Score (PRS)
A proprietary composite metric (0–100) combining 6 weighted factors:
- 25% Academic performance (CGPA + semester trends)
- 25% Coding activity & consistency
- 20% Project complexity & diversity
- 10% Resume quality
- 10% Interview preparation
- 10% Learning consistency

Non-black-box — produces an interpretable label: *"High Skill Gap" → "Moderate Readiness" → "Placement Ready" → "Highly Competitive"* with a per-factor breakdown.

### 2. RAG-Enhanced Personalized Career Guidance
Student-specific Retrieval-Augmented Generation — the AI chat doesn't just answer general questions, it retrieves and reasons over *that student's* academic records, projects, skill profile, and active placement drives before responding. Multi-turn conversation history is preserved per session.

### 3. Multi-LLM Fallback Chain
Intelligent provider selection with graceful degradation:
```
Azure OpenAI → Groq → Gemini → Rule-based response
```
Zero downtime regardless of provider failure.

### 4. Resume Intelligence Engine
- PDF/DOCX upload + text extraction
- Section-level analysis (Contact, Summary, Experience, Skills, Education, Projects, Certifications)
- ATS (Applicant Tracking System) compliance scoring
- Cross-references resume *claims* against the student's actual profile data to detect inconsistencies

### 5. Application-Time Profile Snapshots
When a student applies to a placement drive, a complete immutable snapshot of their profile (academics, skills, projects, certifications, readiness score) is embedded in the `Application` document — preserving the exact state at application time for fair evaluation.

### 6. Glassdoor-Style Interview Intelligence
Students share verified interview experiences with round-by-round details, question banks (by topic & difficulty), outcome tracking, and preparation tips — crowd-sourcing institutional knowledge for future candidates.

### 7. Automatic Eligibility Validation
When applying to a drive, the system auto-validates: CGPA threshold, max backlog limit, allowed branches, and allowed batches — with human-readable rejection reasons.

### 8. BM25 + TF-IDF Semantic Context Ranking
Backend RAG service ranks student data chunks (academic records, courses, placement opportunities) using BM25 + cosine similarity before injecting the most relevant context into the LLM prompt — reducing hallucination and token waste.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND                            │
│  React 18 + Vite + Tailwind CSS                         │
│  Role-Based SPA (50+ routes)                            │
│  6 Dashboards: SuperAdmin | InstitutionAdmin |          │
│  Faculty | Student | PlacementOfficer | Recruiter        │
└──────────────────┬──────────────────────────────────────┘
                   │ REST API (HTTP/JSON)
┌──────────────────▼──────────────────────────────────────┐
│                   BACKEND                               │
│  Node.js + Express (Port 3005)                          │
│  JWT Auth Middleware | Role-Based Access Control        │
│                                                         │
│  Controllers: Auth | Student | Placement | Course |     │
│  Assignment | Academic | AI | Recruiter | User          │
│                                                         │
│  Services:                                              │
│  ┌─────────────────────┐  ┌─────────────────────────┐  │
│  │   RAG Service       │  │   Embedding Utils        │  │
│  │ (Student Context    │  │ (BM25 + TF-IDF +         │  │
│  │  Retrieval +        │  │  Cosine Similarity)      │  │
│  │  Recommendation)    │  └─────────────────────────┘  │
│  └──────────┬──────────┘                               │
└─────────────┼───────────────────────────────────────────┘
              │
     ┌────────┴────────┐
     │                 │
┌────▼──────┐   ┌──────▼────────────────────────────────┐
│ MongoDB   │   │          AI SERVICE (Python)            │
│ Atlas     │   │  FastAPI (7 endpoints)                  │
│           │   │                                         │
│ 13 Models │   │  RAG Pipeline   → LangChain             │
│ + Vector  │   │  Embeddings     → all-MiniLM-L6-v2      │
│   Search  │   │  Vector DB      → MongoDB Atlas         │
│           │   │  LLM Fallback   → Azure → Groq → Gemini │
└───────────┘   │                                         │
                │  Endpoints:                             │
                │  /placement-guidance                    │
                │  /recommendations                       │
                │  /readiness-score                       │
                │  /skill-gap                             │
                │  /analyze-resume                        │
                │  /extract-skills                        │
                │  /match-jobs                            │
                └────────────────────────────────────────┘
```

---

## Data Flow Diagram

### Student AI Chat Flow
```
Student types query
        │
        ▼
  Frontend (AIAssistant page)
        │  POST /api/ai/chat
        ▼
  aiController.js
        │  1. Fetches student profile, academics, skills,
        │     placements, applications from MongoDB
        │
        ▼
  RAG Service (ragService.js)
        │  2. BM25 + TF-IDF ranks relevant context chunks
        │  3. Formats student context as markdown string
        │
        ▼
  AI Python Service (/placement-guidance)
        │  4. Builds LLM system prompt = student context
        │  5. Queries MongoDB Vector Search for
        │     relevant documents (embeddings)
        │  6. Injects retrieved docs into prompt
        │  7. Calls LLM (Azure → Groq → Gemini fallback)
        │
        ▼
  LLM generates personalized response
        │
        ▼
  Saved to AIChat + AIChatSession (MongoDB)
        │
        ▼
  Response returned to frontend
```

### Resume Analysis Flow
```
Student uploads PDF/DOCX
        │
        ▼
  aiController.uploadResume()
        │  Extracts text (mammoth/pdf-parse)
        │
        ▼
  aiController.analyzeResume()
        │  Fetches student profile from MongoDB
        │
        ▼
  AI Python Service (/analyze-resume)
        │  - Section parsing (7 sections)
        │  - ATS compliance scoring
        │  - Cross-reference vs student profile
        │  - Keyword density check
        │
        ▼
  Returns: { overall_score, ats_score,
             sections[], suggestions[], keywords{} }
        │
        ▼
  Student sees ResumeReport page
```

### Placement Drive Application Flow
```
Student views active drives
        │  GET /api/placement-drives/active
        ▼
  placementDriveController.getActiveDrives()
        │  Returns drives + student's application status
        │
Student applies to a drive
        │  POST /api/placement-drives/:id/apply
        ▼
  Eligibility Check:
    - CGPA >= minCGPA ?
    - Backlogs <= maxBacklogs ?
    - Branch in allowedBranches ?
    - Batch in allowedBatches ?
        │
        ▼
  Profile Snapshot captured (immutable)
        │
        ▼
  Application document created in MongoDB
        │
        ▼
  PlacementOfficer reviews applications
        │  GET /api/placement-drives/:id/applications
        ▼
  Updates status: Applied → Shortlisted → Selected/Rejected
```

---

## Modules

| # | Module | Stack | Key Responsibility |
|---|--------|-------|--------------------|
| 1 | **Authentication** | Node/JWT | Register, login, role-based JWT tokens |
| 2 | **User Management** | Node/MongoDB | CRUD users across 6 roles, institution-scoped |
| 3 | **Student Profile** | Node/MongoDB | 360° profile: semesters, projects, internships, hackathons, publications, certifications |
| 4 | **Academic Records** | Node/MongoDB | Semester grades, CGPA, attendance, backlogs |
| 5 | **Course & Assignment** | Node/MongoDB | Course enrollment, assignments, submission & grading |
| 6 | **Placement Drives** | Node/MongoDB | Drive lifecycle: create → apply → shortlist → select |
| 7 | **Applications** | Node/MongoDB | Eligibility validation, profile snapshots, status tracking |
| 8 | **Company Reviews** | Node/MongoDB | Glassdoor-style ratings (6 dimensions), moderation |
| 9 | **Interview Experiences** | Node/MongoDB | Round-by-round experiences, question bank, tips |
| 10 | **AI Chat (RAG)** | Node + Python | Context-aware multi-turn conversations, session management |
| 11 | **Resume Intelligence** | Node + Python | Upload, extract, analyze, ATS score, compare vs profile |
| 12 | **Readiness Score** | Python | Composite PRS 0–100, breakdown, label |
| 13 | **Skill Gap Analysis** | Python | Student skills vs job role requirements, learning recommendations |
| 14 | **Job Matching** | Python | Skill overlap scoring against job descriptions |
| 15 | **Skill Extraction** | Python | Keyword-based + NER skill detection from text |
| 16 | **Vector DB** | Python/MongoDB | Semantic document retrieval with embedding fallback |
| 17 | **RAG Service** | Node | BM25 + TF-IDF context ranking before LLM calls |
| 18 | **Recruiter Portal** | Node/MongoDB | Company profile, job posting, talent search |
| 19 | **Department & Institution** | Node/MongoDB | Hierarchical institution → department → course structure |
| 20 | **Role-Based Dashboards** | React | 6 distinct UIs: SuperAdmin, InstitutionAdmin, Faculty, Student, PlacementOfficer, Recruiter |

---

The core novelty is the **combination** of: personalized RAG (not generic AI chat), a transparent multi-factor Placement Readiness Score, immutable application snapshots, and a crowd-sourced interview intelligence layer — all unified under a single multi-tenant, multi-role academic platform.
  plan accordingly for what has to be improved..for now focus on what are all partially developed ....