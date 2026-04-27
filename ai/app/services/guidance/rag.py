"""
RAG pipeline: placement guidance, recommendations, readiness scoring, skill gap analysis.
"""
import asyncio
import json
import time
import traceback
from typing import Any, AsyncIterator, Dict, List, Optional

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from app.core.cache import build_cache_key, get_json, normalize_query, set_json
from app.core.config import settings
from app.services.context.student import fetch_role_scoped_context
from app.services.retrieval.vector_db import query_vector_db, query_vector_db_with_semantic_cache

LLM_TIMEOUT = settings.LLM_TIMEOUT_SECONDS
LLM_TEMP = settings.LLM_TEMPERATURE
MAX_CTX = settings.MAX_CONTEXT_CHARS


# ── LLM helpers ──────────────────────────────────────────────────

def _get_llm_by_provider(provider: str):
    if provider == "azure":
        key = settings.AZURE_OPENAI_API_KEY
        if not key:
            return None
        try:
            from langchain_openai import AzureChatOpenAI
            endpoint = settings.AZURE_OPENAI_ENDPOINT
            if endpoint and "/openai/v1/" in endpoint:
                endpoint = endpoint.split("/openai/v1/")[0]
            if endpoint and not endpoint.endswith("/"):
                endpoint += "/"
            return AzureChatOpenAI(
                azure_deployment=settings.AZURE_OPENAI_DEPLOYMENT,
                openai_api_version=settings.AZURE_OPENAI_API_VERSION,
                azure_endpoint=endpoint,
                api_key=key,
                temperature=LLM_TEMP,
                request_timeout=LLM_TIMEOUT,
            )
        except Exception:
            return None

    if provider == "groq":
        key = settings.GROQ_API_KEY
        if not key:
            return None
        try:
            from langchain_groq import ChatGroq
            return ChatGroq(
                model_name="llama-3.1-8b-instant",
                temperature=LLM_TEMP,
                api_key=key,
                request_timeout=LLM_TIMEOUT,
            )
        except Exception:
            return None
    return None


async def _invoke_with_failover(messages: list) -> Optional[str]:
    for provider in ["azure", "groq"]:
        llm = _get_llm_by_provider(provider)
        if not llm:
            continue
        try:
            start = time.perf_counter()
            response = await asyncio.wait_for(llm.ainvoke(messages), timeout=LLM_TIMEOUT)
            print(f"[RAG] ✅ {provider} responded in {time.perf_counter() - start:.2f}s")
            return response.content
        except asyncio.TimeoutError:
            print(f"[RAG] ⏱️ {provider} timed out, trying next…")
        except Exception as e:
            print(f"[RAG] ❌ {provider} failed: {e}, trying next…")
    return None


async def _stream_with_failover(messages: list) -> AsyncIterator[str]:
    for provider in ["azure", "groq"]:
        llm = _get_llm_by_provider(provider)
        if not llm:
            continue
        try:
            async for chunk in llm.astream(messages):
                if chunk.content:
                    yield chunk.content
            return
        except Exception as e:
            print(f"[RAG] ❌ {provider} streaming failed: {e}, trying next…")


# ── Context formatting ───────────────────────────────────────────

def _safe(d: Optional[dict], key: str, default=None):
    if d is None:
        return default
    val = d.get(key)
    return val if val is not None else default


def _truncate(text: str, max_chars: int = MAX_CTX) -> str:
    if not text or len(text) <= max_chars:
        return text
    truncated = text[:max_chars]
    last_nl = truncated.rfind("\n")
    if last_nl > max_chars * 0.7:
        truncated = truncated[:last_nl]
    return truncated + "\n\n[… context truncated …]"


def format_student_context(student_data: Dict[str, Any]) -> str:
    parts: List[str] = []
    profile = _safe(student_data, "profile", {})
    if profile:
        name = _safe(profile, "name") or _safe(profile, "firstName", "Student")
        skills = ", ".join(_safe(profile, "skills", []))
        goals = _safe(profile, "careerGoals", "Not specified")
        coding = _safe(profile, "codingStats", {})
        coding_info = ""
        if coding:
            coding_info = (
                f"\n- Coding: Total Solved {_safe(coding, 'totalSolved', 0)} "
                f"(Easy: {_safe(coding, 'easy', 0)}, Medium: {_safe(coding, 'medium', 0)}, "
                f"Hard: {_safe(coding, 'hard', 0)}), Ranking: {_safe(coding, 'ranking', 'N/A')}"
            )
        parts.append(
            f"## Student Profile\n"
            f"- Name: {name}\n"
            f"- Department: {_safe(profile, 'department', '')}\n"
            f"- Year: {_safe(profile, 'currentYear', '')}, Semester: {_safe(profile, 'currentSemester', '')}\n"
            f"- Skills: {skills or 'None listed'}\n"
            f"- Career Goals: {goals}{coding_info}"
        )
    records = _safe(student_data, "academicRecords", [])
    if records:
        latest = records[0] if isinstance(records[0], dict) else {}
        parts.append(f"## Academics\n- CGPA: {_safe(latest, 'cgpa', 'N/A')}, Semester: {_safe(latest, 'semester', 'N/A')}")
    projects = _safe(student_data, "skillProjects", [])
    if projects:
        lines = [f"  • {_safe(p, 'title', 'Untitled')} [{', '.join(_safe(p, 'technologies', []))}]" for p in projects[:5]]
        parts.append("## Projects\n" + "\n".join(lines))
    drives = _safe(student_data, "placementDrives", [])
    if drives:
        lines = [f"  • {_safe(d, 'company', 'Unknown')} – {_safe(d, 'position', '')} | Requires: {', '.join(_safe(d, 'requiredSkills', []))}" for d in drives[:5]]
        parts.append("## Placement Opportunities\n" + "\n".join(lines))
    applications = _safe(student_data, "applications", [])
    if applications:
        lines = [f"  • {_safe(a, 'company', 'Unknown')} – {_safe(a, 'status', 'unknown')}" for a in applications[:5]]
        parts.append("## Applications\n" + "\n".join(lines))
    courses = _safe(student_data, "courses", [])
    if courses:
        parts.append("## Enrolled Courses\n- " + ", ".join(_safe(c, "name", "?") for c in courses[:6]))
    return "\n\n".join(parts) if parts else "No student data available."


def format_authorized_context(user_role: str, context: Optional[Dict], scope: str) -> str:
    if not context:
        return f"Scope: {scope}\nNo authorized context available."
    if user_role == "student":
        return f"Scope: {scope}\n\n{format_student_context(context)}"
    return f"Scope: {scope}\n\n{json.dumps(context, indent=2, default=str)}"


# ── Placement Readiness Score ────────────────────────────────────

def compute_placement_readiness(student_data: Dict[str, Any]) -> Dict[str, Any]:
    if not student_data:
        return {"score": 0, "label": "No Data", "breakdown": {}}
    profile = _safe(student_data, "profile", {})
    records = _safe(student_data, "academicRecords", [])
    projects = _safe(student_data, "skillProjects", [])
    skills = _safe(profile, "skills", [])
    applications = _safe(student_data, "applications", [])
    courses = _safe(student_data, "courses", [])

    cgpa = _safe(records[0], "cgpa", 0) if records else 0
    academic = min((cgpa or 0) / 10 * 100, 100) * 0.25
    skill_s = min(len(skills) / 10 * 100, 100) * 0.25
    project_s = min(len(projects) / 5 * 100, 100) * 0.20
    app_s = min(len(applications) / 3 * 100, 100) * 0.15
    learn_s = min(len(courses) / 4 * 100, 100) * 0.15
    total = max(0, min(100, round(academic + skill_s + project_s + app_s + learn_s)))

    if total >= 81:
        label = "Highly Competitive"
    elif total >= 61:
        label = "Placement Ready"
    elif total >= 41:
        label = "Moderate Readiness"
    else:
        label = "Needs Improvement"

    return {
        "score": total,
        "label": label,
        "breakdown": {
            "academic": round(academic, 1),
            "skills": round(skill_s, 1),
            "projects": round(project_s, 1),
            "applications": round(app_s, 1),
            "learning": round(learn_s, 1),
        },
    }


# ── Skill Gap Analysis ───────────────────────────────────────────

def analyze_skill_gaps(student_data: Dict[str, Any]) -> Dict[str, Any]:
    if not student_data:
        return {"gaps": [], "student_skills": [], "required_skills": []}
    profile = _safe(student_data, "profile", {})
    student_skills = [s.lower() for s in _safe(profile, "skills", [])]
    drives = _safe(student_data, "placementDrives", [])
    required: set = set()
    for d in drives:
        for s in _safe(d, "requiredSkills", []):
            required.add(s)
    gaps = [s for s in required if s.lower() not in student_skills]
    return {"student_skills": _safe(profile, "skills", []), "required_skills": list(required), "gaps": gaps}


# ── Fallback (no LLM) ────────────────────────────────────────────

def _is_general_query(query: str) -> bool:
    q = query.lower().strip()
    general = ["what is ", "what are ", "explain ", "define ", "how does ", "how do ", "tell me about "]
    placement = ["my placement", "my readiness", "my skills", "my resume", "skill gap", "placement drive"]
    return any(q.startswith(p) or p in q for p in general) and not any(p in q for p in placement)


def _build_fallback(query: str, student_data: Optional[Dict], doc_context: str) -> str:
    name = "there"
    if student_data:
        profile = _safe(student_data, "profile", {})
        name = _safe(profile, "name") or _safe(profile, "firstName", "there")

    if _is_general_query(query):
        return (
            f"Hi **{name}**! You asked: *\"{query}\"*\n\n"
            "⚠️ I'm running without an LLM backend and can only answer placement-related questions.\n\n"
            "Configure a Groq or Azure OpenAI API key in `.env` to unlock full AI responses."
        )

    parts = [f"Hi **{name}**! Here's what I found for: *\"{query}\"*\n"]
    if student_data:
        prs = compute_placement_readiness(student_data)
        parts.append(f"### 📊 Placement Readiness: **{prs['score']}/100** ({prs['label']})\n")
        gaps = analyze_skill_gaps(student_data)
        if gaps["gaps"]:
            parts.append(f"### 🎯 Skill Gaps\nMissing: **{', '.join(gaps['gaps'][:8])}**\n")
        projects = _safe(student_data, "skillProjects", [])
        if len(projects) < 3:
            parts.append(f"### 🛠️ Projects\nYou have **{len(projects)}** project(s). Aim for at least 3.\n")
    if doc_context and len(doc_context.strip()) > 50:
        parts.append(f"### 📄 Relevant Information\n{doc_context[:1500]}\n")
    parts.append("---\n*Rule-based response — configure an LLM API key for richer guidance.*")
    return "\n".join(parts)


# ── System prompt ────────────────────────────────────────────────

_SYSTEM_PROMPT = """You are SkillSage AI, an empathetic Career & Placement Mentor for university students.

=== AUTHORIZED SCOPE ===
{scope}

=== STUDENT PROFILE & CONTEXT ===
{student_context}

=== KNOWLEDGE BASE / PLACEMENT DOCUMENTS ===
{doc_context}

### THE STUDENT'S QUESTION:
"{query}"

### GUIDELINES:
1. Address the specific question directly and immediately.
2. Use the student profile to personalize your response.
3. Incorporate relevant placement documents naturally.
4. Use a warm, professional, encouraging tone.
5. Use markdown formatting (headers, bold, bullets).
6. Do not mention "contexts", "database results", or "retrieved documents".
7. Conclude with 1-2 specific, actionable next steps."""


def _build_messages(scope: str, student_context: str, doc_context: str, query: str,
                    messages: Optional[List[Dict[str, str]]]) -> list:
    sys_content = _SYSTEM_PROMPT.format(
        scope=scope, student_context=student_context, doc_context=doc_context, query=query
    )
    chat = [SystemMessage(content=sys_content)]
    for msg in (messages or [])[-6:]:
        if msg.get("role") == "user":
            chat.append(HumanMessage(content=msg.get("content", "")))
        elif msg.get("role") == "assistant":
            chat.append(AIMessage(content=msg.get("content", "")))
    chat.append(HumanMessage(content=query))
    return chat


# ── Public API ───────────────────────────────────────────────────

async def generate_guidance(
    user_id: str,
    query: str,
    student_data: Optional[Dict[str, Any]] = None,
    messages: Optional[List[Dict[str, str]]] = None,
    user_role: str = "student",
    institution_id: Optional[str] = None,
) -> str:
    norm_q = normalize_query(query)
    norm_msgs = [{"role": m.get("role", ""), "content": normalize_query(m.get("content", ""))} for m in (messages or [])[-6:]]
    cache_key = build_cache_key("ai-response", user_id, user_role, institution_id, norm_q, norm_msgs)

    cached = await get_json(cache_key)
    if cached:
        return cached

    async def _resolve():
        if student_data is not None:
            return student_data, "Context provided by gateway."
        return await fetch_role_scoped_context(user_id, user_role, institution_id, query)

    context_task = asyncio.create_task(_resolve())
    doc_context, semantic_hit = await query_vector_db_with_semantic_cache(query, n_results=5, response_cache_key=cache_key)
    if semantic_hit:
        await set_json(cache_key, semantic_hit, ttl_seconds=600)
        return semantic_hit

    resolved, scope = await context_task
    student_ctx = _truncate(format_authorized_context(user_role, resolved, scope))
    doc_ctx = _truncate(doc_context, max_chars=MAX_CTX // 2)

    chat_messages = _build_messages(scope, student_ctx, doc_ctx, query, messages)
    llm_response = await _invoke_with_failover(chat_messages)
    if llm_response:
        await set_json(cache_key, llm_response, ttl_seconds=600)
        return llm_response

    fallback = _build_fallback(query, resolved, doc_ctx)
    await set_json(cache_key, fallback, ttl_seconds=300)
    return fallback


async def generate_guidance_stream(
    user_id: str,
    query: str,
    student_data: Optional[Dict[str, Any]] = None,
    messages: Optional[List[Dict[str, str]]] = None,
    user_role: str = "student",
    institution_id: Optional[str] = None,
) -> AsyncIterator[str]:
    async def _resolve():
        if student_data is not None:
            return student_data, "Context provided by gateway."
        return await fetch_role_scoped_context(user_id, user_role, institution_id, query)

    context_task = asyncio.create_task(_resolve())
    retrieval_task = asyncio.create_task(query_vector_db(query))
    resolved, scope = await context_task
    try:
        doc_context = await retrieval_task
    except Exception:
        doc_context = ""

    student_ctx = _truncate(format_authorized_context(user_role, resolved, scope))
    doc_ctx = _truncate(doc_context, max_chars=MAX_CTX // 2)
    chat_messages = _build_messages(scope, student_ctx, doc_ctx, query, messages)

    streamed_any = False
    async for chunk in _stream_with_failover(chat_messages):
        streamed_any = True
        yield chunk
    if not streamed_any:
        yield _build_fallback(query, resolved, doc_ctx)


async def generate_recommendations(
    user_id: str,
    student_data: Optional[Dict[str, Any]] = None,
    user_role: str = "student",
    institution_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    if student_data is None:
        student_data, _ = await fetch_role_scoped_context(user_id, user_role, institution_id)
    if not student_data:
        return []

    recommendations: List[Dict[str, Any]] = []
    profile = _safe(student_data, "profile", {})
    records = _safe(student_data, "academicRecords", [])
    projects = _safe(student_data, "skillProjects", [])
    courses = _safe(student_data, "courses", [])
    applications = _safe(student_data, "applications", [])

    prs = compute_placement_readiness(student_data)
    recommendations.append({
        "type": "readiness",
        "priority": "high" if prs["score"] < 50 else "medium",
        "title": f"Placement Readiness: {prs['score']}/100 ({prs['label']})",
        "message": f"Score breakdown — Academic: {prs['breakdown'].get('academic', 0)}, Skills: {prs['breakdown'].get('skills', 0)}, Projects: {prs['breakdown'].get('projects', 0)}.",
    })

    if records:
        cgpa = _safe(records[0], "cgpa", 0) or 0
        if cgpa < 7.5:
            recommendations.append({
                "type": "academic", "priority": "high",
                "title": "Improve Academic Performance",
                "message": f"Your CGPA is {cgpa}. Many top companies require 7.5+.",
            })

    gaps = analyze_skill_gaps(student_data)
    if gaps["gaps"]:
        recommendations.append({
            "type": "skills", "priority": "high",
            "title": "Bridge Skill Gaps",
            "message": f"Missing skills for active drives: {', '.join(gaps['gaps'][:5])}.",
        })

    if len(projects) < 3:
        recommendations.append({
            "type": "projects", "priority": "medium",
            "title": "Add More Projects",
            "message": f"You have {len(projects)} project(s). Aim for 3+ to strengthen your profile.",
        })

    drives = _safe(student_data, "placementDrives", [])
    if drives and not applications:
        recommendations.append({
            "type": "applications", "priority": "high",
            "title": "Apply to Placement Drives",
            "message": f"There are {len(drives)} active drive(s). Start applying!",
        })

    return recommendations


async def analyze_resume_text(resume_text: str, student_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    from app.services.skills.extractor import extract_skills
    resume_skills = await extract_skills(resume_text)
    gaps = analyze_skill_gaps(student_data or {})
    prs = compute_placement_readiness(student_data or {})
    return {
        "extracted_skills": resume_skills,
        "skill_gaps": gaps.get("gaps", []),
        "readiness": prs,
        "suggestions": [
            "Add quantifiable achievements to each experience.",
            "Include links to GitHub projects.",
            "Tailor your resume to each job description.",
        ],
    }


async def analyze_resume_with_jd(resume_text: str, job_description: str,
                                  student_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    from app.services.skills.extractor import extract_skills
    from app.services.skills.matcher import match_jobs
    resume_skills = await extract_skills(resume_text)
    match_score = await match_jobs(resume_skills, job_description)
    base = await analyze_resume_text(resume_text, student_data)
    base["jd_match_score"] = match_score
    return base
