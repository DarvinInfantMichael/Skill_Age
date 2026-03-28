# SkillSage AI

AI-powered skill intelligence and placement readiness platform for students, institutions, and recruiters.

SkillSage AI is designed to solve a high-friction problem in campus hiring: grades are visible, but real technical ability and hiring readiness are not. The platform converts fragmented student effort (projects, coding, academics, resume, application behavior) into explainable employability intelligence, role-specific actions, and placement outcomes.

## Problem

Current placement systems are weak in three ways:

1. Evidence gap

- Most college systems track marks, not verified skills and project depth.

2. Matching gap

- Resume keyword matching misses true skill transferability and practical readiness.

3. Guidance gap

- Students get generic advice, not contextual recommendations grounded in their own data.

## Solution

SkillSage AI unifies academic, profile, placement, and recruiter workflows into one multi-role platform with an AI intelligence layer:

- Institution-facing operations (users, departments, courses, drives, analytics)
- Student-facing career progression (profile, skills, roadmaps, placements, resume)
- Recruiter-facing hiring pipeline (jobs, applicants, talent exploration)
- FastAPI-based RAG engine for personalized career guidance and resume intelligence

## What Makes This Unique

### 1. Explainable Placement Readiness Intelligence

- Composite readiness flow with factor-level breakdown, not black-box scoring.

### 2. Role-Scoped Personalized RAG

- AI guidance is generated with authenticated role and institution context, plus retrieval context.

### 3. Resume Intelligence With Evidence Alignment

- PDF/DOCX extraction + structured analysis + ATS-focused feedback + profile-aware enrichment.

### 4. Application Lifecycle Intelligence

- Drive eligibility checks, status transitions, reviews, and interview experiences in one pipeline.

### 5. Multi-Actor Operating Model

- One platform serving 6 roles: student, faculty, placement officer, recruiter, institution admin, super admin.

## Creativity and Novelty Upgrades (Next-Level Direction)

The current platform is strong and functional. The next leap is to make SkillSage AI category-defining through these innovation layers:

1. Skill Graph Engine

- Move from flat skill tags to graph-based capability inference (for example, React + JS implies faster adaptation to Next.js patterns).

2. Verifiable Evidence Ledger

- Generate claim-to-evidence mapping for every major resume claim using profile/projects/activity traces.

3. Temporal Readiness Intelligence

- Track momentum, not just static score: consistency trend, recent growth velocity, interview conversion trajectory.

4. Counterfactual Career Simulation

- Answer what-if scenarios such as: "If I improve DSA + SQL in 6 weeks, how does my fit change for Product companies?"

5. Institution Talent Heatmap

- Department/semester skill heatmaps, risk clusters, and intervention recommendations.

6. Recruiter Match Explainability Cards

- For each applicant-role fit, provide concise reason codes (matched evidence, missing competencies, confidence band).

## Current System Architecture

SkillSage AI is implemented as a 3-tier system:

1. Frontend

- React + Vite + Tailwind
- Role-based single-page app with 50+ routes

2. Backend Gateway

- Node.js + Express + MongoDB
- Auth, role control, domain CRUD, AI proxy orchestration

3. AI Service

- Python + FastAPI + RAG pipeline
- Hybrid retrieval and model fallback architecture

High-level flow:

```text
React Frontend
	-> Express API Gateway
		-> FastAPI AI Service
			-> MongoDB role-scoped context
			-> Hybrid retrieval (vector + keyword + rerank)
			-> LLM generation (Azure primary, Groq fallback)
```

## Optimization-First Architecture Plan

To make this project highly optimized and production-grade, the architecture focus is:

### A. Performance

- Route-level code splitting by role dashboard
- Pagination and projection-first API design for heavy list views
- Hot-path MongoDB indexes for chats, applications, drives, profile timelines
- Multi-layer caching for embeddings, retrieval, and AI responses

### B. Reliability

- Consistent API error envelope and request IDs
- Health checks for DB, cache, and model providers
- Background processing for long-running tasks (bulk ingest, enrichment)

### C. Security

- Environment-specific CORS allowlist
- Rate limits on auth and AI routes
- Stronger upload validation pipeline and scanning hooks
- Audit logs for privileged actions (admin/recruiter/placement workflows)

### D. AI Quality

- Better retrieval evaluation loop (precision at top-k context)
- Prompt guardrails by role and workflow intent
- Output schema contracts for downstream UI reliability

## Feature Status: What Is Live vs Partially Developed

### Live and working

- Multi-role auth and dashboards
- Student profile and academic modules
- Placement drive lifecycle and application status management
- Recruiter jobs/applicants/talent surfaces
- AI chat sessions and contextual recommendations
- Resume upload and analysis with report rendering

### Partially developed / needs deepening

- Super admin analytics and settings modules
- Institution admin settings module
- Placement officer settings module
- Enterprise observability (metrics/traces/alerts)
- End-to-end load and failure-mode testing
- Fully standardized environment templates and deployment runbooks

For full current inventory, see [README-CURRENT-PROJECT-STATUS.md](README-CURRENT-PROJECT-STATUS.md).

## Idea-to-Execution Matrix (Side by Side)

| Capability                               | Initial Idea    | Current State                                            | Status                                            |
| ---------------------------------------- | --------------- | -------------------------------------------------------- | ------------------------------------------------- |
| Multi-role platform (6 roles)            | Planned         | Implemented with role dashboards and APIs                | Done                                              |
| Personalized AI guidance                 | Planned         | Role-scoped RAG + session-based AI chat                  | Done                                              |
| Resume intelligence                      | Planned         | Upload, parsing, ATS-style analysis, JD comparison       | Done                                              |
| Placement readiness scoring              | Planned         | Endpoint and readiness logic implemented                 | Partial (needs stronger explainability UX)        |
| Skill gap analysis                       | Planned         | Endpoint-level support available                         | Partial (needs deeper roadmap coupling)           |
| Job matching intelligence                | Planned         | Matching endpoints and recruiter/student flows available | Partial (needs explainability + confidence bands) |
| Skill graph inference                    | Planned concept | Not yet graph-native                                     | Not done                                          |
| Live market-aware recommendations        | Planned concept | Baseline recommendations available                       | Partial                                           |
| Immutable profile snapshot at apply time | Planned         | Application lifecycle implemented                        | Partial/verify-in-model                           |
| Crowd-sourced interview intelligence     | Planned         | Reviews and experiences implemented                      | Done (can be expanded with moderation analytics)  |

### Extra Progress Beyond Initial Idea

- FastAPI-first AI orchestration split from backend gateway
- Hybrid retrieval strategy (vector + keyword + rerank)
- Multi-layer caching strategy (embedding, retrieval, response)
- Role/institution scoped context retrieval pipeline
- Rich role-specific operational surfaces for institution and recruiter workflows

## Why This Project Can Be Explained as High Novelty

When presenting SkillSage AI, the strongest novelty statement is:

SkillSage AI is not just "AI chat for students." It is an evidence-driven employability operating system that combines role-scoped RAG, explainable readiness intelligence, and multi-actor hiring workflows into one platform.

Short pitch version:

"We are replacing static resumes and isolated placement tools with a real-time intelligence layer that can explain readiness, predict gaps, and improve hiring outcomes across students, colleges, and recruiters."

## Documentation Index

- Current implementation status: [README-CURRENT-PROJECT-STATUS.md](README-CURRENT-PROJECT-STATUS.md)
- Features breakdown: [README-FEATURES.md](README-FEATURES.md)
- RAG architecture and readiness: [README-RAG.md](README-RAG.md)
- Resume module details: [README-RESUME.md](README-RESUME.md)
- Diagram master reference: [PROJECT-DIAGRAMS-MASTER.md](PROJECT-DIAGRAMS-MASTER.md)
- Extended docs: [@docs](%40docs)

## Quick Start

Prerequisites:

- Node.js 18+
- Python 3.9+
- MongoDB

Setup and run:

```bash
# 1) AI service
cd ai
uv venv && source .venv/bin/activate
uv pip install -r requirements.txt
python main.py

# 2) Backend
cd ../backend
npm install
npm run dev

# 3) Frontend
cd ../frontend
npm install
npm run dev
```

Default ports:

- Frontend: 5173
- Backend: 3005
- AI Service: 8000

## Roadmap: From Strong Project to Category Leader

1. Stabilize

- Security hardening, validation, error contracts, indexing

2. Scale

- Observability stack, caching strategy tuning, reliability SLOs

3. Differentiate

- Skill graph, evidence ledger, counterfactual simulation, institutional intelligence layer

SkillSage AI is already a working multi-role platform. The next phase turns it into a novel intelligence product that others can clearly recognize as beyond standard placement software.
