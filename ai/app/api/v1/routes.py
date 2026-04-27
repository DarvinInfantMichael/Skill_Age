"""
All v1 API routes.
"""
import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.api.v1.schemas import (
    GuidanceRequest,
    IngestDocumentRequest,
    JobMatchRequest,
    ResumeAnalysisRequest,
    ResumeJDAnalysisRequest,
    SkillExtractionRequest,
)
from app.services.context.student import fetch_role_scoped_context
from app.services.guidance.rag import (
    analyze_resume_text,
    analyze_resume_with_jd,
    analyze_skill_gaps,
    compute_placement_readiness,
    generate_guidance,
    generate_guidance_stream,
    generate_recommendations,
)
from app.services.retrieval.vector_db import add_document
from app.services.skills.extractor import extract_skills
from app.services.skills.matcher import match_jobs

router = APIRouter()


# ── Health ───────────────────────────────────────────────────────

@router.get("/health")
async def health():
    from app.core.cache import health as cache_health
    from app.core.db import health as mongo_health
    from app.services.embeddings.service import get_model_status
    from app.services.retrieval.vector_db import health as vector_health
    import os

    cache_status = await cache_health()
    mongo_status = mongo_health()
    vector_status = await vector_health()
    model_status = get_model_status()
    all_ok = mongo_status.get("status") == "ok" and cache_status.get("provider") in ("redis", "memory")
    return {
        "status": "healthy" if all_ok else "degraded",
        "dependencies": {
            "mongodb": mongo_status,
            "cache": cache_status,
            "vector_db": vector_status,
            "embedding_model": model_status,
            "llm_configured": bool(os.getenv("AZURE_OPENAI_API_KEY") or os.getenv("GROQ_API_KEY")),
        },
    }


# ── Guidance ─────────────────────────────────────────────────────

@router.post("/placement-guidance")
async def placement_guidance(request: GuidanceRequest):
    try:
        result = await generate_guidance(
            request.user_id, request.query, request.student_data,
            request.messages, request.user_role, request.institution_id,
        )
        return {"success": True, "guidance": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/placement-guidance/stream")
async def placement_guidance_stream(request: GuidanceRequest):
    async def _events():
        try:
            async for chunk in generate_guidance_stream(
                request.user_id, request.query, request.student_data,
                request.messages, request.user_role, request.institution_id,
            ):
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(
        _events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"},
    )


# ── Recommendations ──────────────────────────────────────────────

@router.post("/recommendations")
async def get_recommendations(request: GuidanceRequest):
    try:
        recs = await generate_recommendations(
            request.user_id, request.student_data, request.user_role, request.institution_id,
        )
        return {"success": True, "recommendations": recs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Readiness Score ──────────────────────────────────────────────

@router.post("/readiness-score")
async def readiness_score(request: GuidanceRequest):
    try:
        return {"success": True, "readiness": compute_placement_readiness(request.student_data or {})}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Skill Gap ────────────────────────────────────────────────────

@router.post("/skill-gap")
async def skill_gap(request: GuidanceRequest):
    try:
        return {"success": True, "analysis": analyze_skill_gaps(request.student_data or {})}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Resume Analysis ──────────────────────────────────────────────

@router.post("/analyze-resume")
async def resume_analysis(request: ResumeAnalysisRequest):
    try:
        student_data = request.student_data
        if student_data is None and request.user_id:
            student_data, _ = await fetch_role_scoped_context(request.user_id, request.user_role, request.institution_id)
        return {"success": True, "analysis": await analyze_resume_text(request.resume_text, student_data)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze-resume-jd")
async def resume_jd_analysis(request: ResumeJDAnalysisRequest):
    try:
        student_data = request.student_data
        if student_data is None and request.user_id:
            student_data, _ = await fetch_role_scoped_context(request.user_id, request.user_role, request.institution_id)
        return {"success": True, "analysis": await analyze_resume_with_jd(request.resume_text, request.job_description, student_data)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Skills & Jobs ────────────────────────────────────────────────

@router.post("/extract-skills")
async def skill_extraction(request: SkillExtractionRequest):
    try:
        return {"success": True, "skills": await extract_skills(request.text)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/match-jobs")
async def job_matching(request: JobMatchRequest):
    try:
        return {"success": True, "match_score": await match_jobs(request.skills, request.job_description)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Document Ingestion ───────────────────────────────────────────

@router.post("/ingest-document")
async def ingest_document(request: IngestDocumentRequest):
    try:
        await add_document(request.text, request.metadata, request.doc_id)
        return {"success": True, "message": "Document ingested as embeddings"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
