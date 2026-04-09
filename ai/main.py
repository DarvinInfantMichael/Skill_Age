"""
SkillSage AI Service – FastAPI entry point
============================================
Exposes these endpoints (aligned with PRD §10):

  GET   /                         Health check
  POST  /placement-guidance       RAG-enhanced career guidance  (§5.6)
  POST  /recommendations          Personalized recommendations  (§5.7)
  POST  /readiness-score          Placement Readiness Score      (§5.2)
  POST  /skill-gap                Skill gap analysis             (§5.3)
  POST  /analyze-resume           Resume intelligence            (§5.4)
  POST  /extract-skills           Keyword-based skill extraction
  POST  /match-jobs               Job-skill match score
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import os
from dotenv import load_dotenv

# Import components
from rag_pipeline import (
    generate_guidance,
    generate_recommendations,
    compute_placement_readiness,
    analyze_skill_gaps,
    analyze_resume_text,
    analyze_resume_with_jd,
)
from skill_extractor import extract_skills
from job_matcher import match_jobs
from vector_db import query_vector_db
from cache_service import health as cache_health
from student_context_service import fetch_role_scoped_context

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = FastAPI(title="SkillSage AI Service", version="1.0.0")

# Allow the Node.js backend to call us
# Configure via CORS_ORIGINS env var – comma-separated list of allowed origins.
# Example: CORS_ORIGINS=http://localhost:5173,https://app.skillsage.ai
_cors_env = os.getenv("CORS_ORIGINS", "http://localhost:5173")
CORS_ORIGINS = [o.strip() for o in _cors_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ───── Request schemas ─────

class GuidanceRequest(BaseModel):
    user_id: str
    user_role: str = "student"
    institution_id: Optional[str] = None
    query: str = ""
    student_data: Optional[Dict[str, Any]] = None
    messages: Optional[List[Dict[str, str]]] = None # List of {"role": "...", "content": "..."}

class SkillExtractionRequest(BaseModel):
    text: str

class JobMatchRequest(BaseModel):
    skills: List[str]
    job_description: str

class ResumeAnalysisRequest(BaseModel):
    user_id: Optional[str] = None
    user_role: str = "student"
    institution_id: Optional[str] = None
    resume_text: str
    student_data: Optional[Dict[str, Any]] = None


class ResumeJDAnalysisRequest(ResumeAnalysisRequest):
    job_description: str


# ───── Health ─────

@app.get("/")
async def root():
    cache_status = await cache_health()
    return {
        "message": "SkillSage AI Service is running",
        "version": "1.0.0",
        "llm_configured": bool(os.getenv("AZURE_OPENAI_API_KEY") or os.getenv("GROQ_API_KEY")),
        "embedding_configured": bool(os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT") or os.getenv("AZURE_OPENAI_EMBEDDING_MODEL")),
        "cache": cache_status,
        "hybrid_retrieval": True,
    }

# ───── PRD §5.6 – Career Guidance (RAG) ─────

@app.post("/placement-guidance")
async def placement_guidance(request: GuidanceRequest):
    try:
        result = await generate_guidance(
            request.user_id, 
            request.query, 
            request.student_data,
            request.messages,
            request.user_role,
            request.institution_id,
        )
        return {"success": True, "guidance": result}
    except Exception as e:
        print(f"[/placement-guidance] Error: {e}")
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ───── PRD §5.7 – Recommendations ─────

@app.post("/recommendations")
async def get_recommendations(request: GuidanceRequest):
    try:
        recommendations = await generate_recommendations(
            request.user_id,
            request.student_data,
            request.user_role,
            request.institution_id,
        )
        return {"success": True, "recommendations": recommendations}
    except Exception as e:
        print(f"[/recommendations] Error: {e}")
        import traceback; traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ───── PRD §5.2 – Placement Readiness Score ─────

@app.post("/readiness-score")
async def readiness_score(request: GuidanceRequest):
    try:
        prs = compute_placement_readiness(request.student_data or {})
        return {"success": True, "readiness": prs}
    except Exception as e:
        print(f"[/readiness-score] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ───── PRD §5.3 – Skill Gap Analysis ─────

@app.post("/skill-gap")
async def skill_gap(request: GuidanceRequest):
    try:
        gaps = analyze_skill_gaps(request.student_data or {})
        return {"success": True, "analysis": gaps}
    except Exception as e:
        print(f"[/skill-gap] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ───── PRD §5.4 – Resume Analysis ─────

@app.post("/analyze-resume")
async def resume_analysis(request: ResumeAnalysisRequest):
    try:
        student_data = request.student_data
        if student_data is None and request.user_id:
            student_data, _ = await fetch_role_scoped_context(
                request.user_id,
                request.user_role,
                request.institution_id,
            )
        result = await analyze_resume_text(request.resume_text, student_data)
        return {"success": True, "analysis": result}
    except Exception as e:
        print(f"[/analyze-resume] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze-resume-jd")
async def resume_jd_analysis(request: ResumeJDAnalysisRequest):
    try:
        student_data = request.student_data
        if student_data is None and request.user_id:
            student_data, _ = await fetch_role_scoped_context(
                request.user_id,
                request.user_role,
                request.institution_id,
            )
        result = await analyze_resume_with_jd(
            request.resume_text,
            request.job_description,
            student_data,
        )
        return {"success": True, "analysis": result}
    except Exception as e:
        print(f"[/analyze-resume-jd] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ───── Skill Extraction ─────

@app.post("/extract-skills")
async def skill_extraction(request: SkillExtractionRequest):
    try:
        skills = await extract_skills(request.text)
        return {"success": True, "skills": skills}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ───── Job Matching ─────

@app.post("/match-jobs")
async def job_matching(request: JobMatchRequest):
    try:
        match_score = await match_jobs(request.skills, request.job_description)
        return {"success": True, "match_score": match_score}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ───── Entry-point ─────

if __name__ == "__main__":
    port = int(os.getenv("PORT", 10000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
