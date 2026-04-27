"""
SkillSage AI Service – FastAPI entry point
============================================
Exposes these endpoints (aligned with PRD §10):

  GET   /                         Health check (deep)
  POST  /placement-guidance       RAG-enhanced career guidance  (§5.6)
  POST  /placement-guidance/stream SSE streaming guidance       (§5.6)
  POST  /recommendations          Personalized recommendations  (§5.7)
  POST  /readiness-score          Placement Readiness Score      (§5.2)
  POST  /skill-gap                Skill gap analysis             (§5.3)
  POST  /analyze-resume           Resume intelligence            (§5.4)
  POST  /extract-skills           Keyword-based skill extraction
  POST  /match-jobs               Job-skill match score
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import asyncio
import time
import uvicorn
import os
from dotenv import load_dotenv

# Import components
from rag_pipeline import (
    generate_guidance,
    generate_guidance_stream,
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

app = FastAPI(title="SkillSage AI Service", version="1.1.0")

# ───── Startup: eager model loading + pre-warm embeddings ─────

_COMMON_QUERIES = [
    "how to prepare for placement",
    "skill gap analysis",
    "resume tips",
    "how to improve cgpa",
    "which companies are hiring",
    "placement readiness score",
    "interview preparation tips",
    "projects to add to resume",
]

_startup_time: float = 0.0


@app.on_event("startup")
async def _startup():
    """Production startup: eagerly load models so first request is fast."""
    global _startup_time
    start = time.perf_counter()

    # 1. Eagerly load the local embedding model (eliminates ~5s cold start)
    from embedding_service import eagerly_load_local_model, get_embeddings
    print("[Startup] Eagerly loading local embedding model…")
    await asyncio.to_thread(eagerly_load_local_model)

    # 2. Pre-warm embeddings for common queries
    print("[Startup] Pre-warming embeddings for common queries…")
    tasks = [get_embeddings(q) for q in _COMMON_QUERIES]
    await asyncio.gather(*tasks, return_exceptions=True)

    _startup_time = time.perf_counter() - start
    print(f"[Startup] ✅ Ready in {_startup_time:.2f}s – {len(_COMMON_QUERIES)} embeddings cached.")


# ───── Request timing middleware ─────

@app.middleware("http")
async def _add_timing_header(request: Request, call_next):
    """Add X-Response-Time header to every response for observability."""
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000
    response.headers["X-Response-Time"] = f"{elapsed_ms:.1f}ms"
    return response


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


# ───── Deep Health Check ─────

@app.get("/")
async def root():
    """Deep health check — verifies connectivity to all dependencies."""
    from embedding_service import get_model_status
    from mongo_service import health as mongo_health
    from vector_db import health as vector_health

    cache_status = await cache_health()
    mongo_status = mongo_health()
    vector_status = await vector_health()
    model_status = get_model_status()

    all_ok = (
        mongo_status.get("status") == "ok"
        and cache_status.get("provider") in ("redis", "memory")
    )

    return {
        "status": "healthy" if all_ok else "degraded",
        "version": "1.1.0",
        "startup_time_seconds": round(_startup_time, 2),
        "dependencies": {
            "mongodb": mongo_status,
            "cache": cache_status,
            "vector_db": vector_status,
            "embedding_model": model_status,
            "llm_configured": bool(os.getenv("AZURE_OPENAI_API_KEY") or os.getenv("GROQ_API_KEY")),
        },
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


# ───── PRD §5.6 – Streaming Guidance (SSE) ─────

@app.post("/placement-guidance/stream")
async def placement_guidance_stream(request: GuidanceRequest):
    """Stream LLM responses via Server-Sent Events for lower perceived latency."""

    async def _event_generator():
        try:
            async for chunk in generate_guidance_stream(
                request.user_id,
                request.query,
                request.student_data,
                request.messages,
                request.user_role,
                request.institution_id,
            ):
                # SSE format: data: <content>\n\n
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    import json
    return StreamingResponse(
        _event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # disable nginx buffering
        },
    )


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
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
