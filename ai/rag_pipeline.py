"""
SkillSage AI – RAG Pipeline
============================
Implements all PRD AI features:
 • Personalized placement guidance (Section 5.6)
 • Skill gap analysis (Section 5.3)
 • Resume intelligence helpers (Section 5.4)
 • AI recommendations (Section 5.7)
 • Placement readiness scoring (Section 5.2)

Works with or without an LLM: when Azure/OpenAI keys are present it uses
ChatOpenAI/AzureChatOpenAI; otherwise it builds a rich, rule-based response
from the student context + vector-DB document context.
"""

import asyncio
import json
import os
import re
import time
import traceback
from typing import List, Optional, Dict, Any, AsyncIterator

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from cache_service import build_cache_key, get_json, set_json
from student_context_service import fetch_role_scoped_context
from vector_db import query_vector_db

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# ── Configuration ────────────────────────────────────────────────
LLM_TIMEOUT_SECONDS = int(os.getenv("LLM_TIMEOUT_SECONDS", "30"))
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.7"))
# Approximate character budget for context sent to LLM.
# ~4 chars/token → 8000 chars ≈ 2000 tokens, leaving room for system prompt + response.
MAX_CONTEXT_CHARS = int(os.getenv("MAX_CONTEXT_CHARS", "8000"))

# ────────────────────────────────────────────────────────────────
#  Helpers
# ────────────────────────────────────────────────────────────────

def _truncate_context(text: str, max_chars: int = MAX_CONTEXT_CHARS) -> str:
    """Truncate context to a safe token budget so we don't blow the LLM context window."""
    if not text or len(text) <= max_chars:
        return text
    truncated = text[:max_chars]
    # Try to cut at a clean line boundary
    last_newline = truncated.rfind("\n")
    if last_newline > max_chars * 0.7:
        truncated = truncated[:last_newline]
    return truncated + "\n\n[… context truncated for brevity …]"


def _get_llm():
    """Return a tuple (llm_instance, provider_name) or (None, None) if keys are missing."""
    azure_key = os.getenv("AZURE_OPENAI_API_KEY")
    groq_key = os.getenv("GROQ_API_KEY")

    print(f"[RAG] LLM key check — Azure: {'SET' if azure_key else 'MISSING'}, Groq: {'SET' if groq_key else 'MISSING'}")

    if azure_key:
        try:
            from langchain_openai import AzureChatOpenAI
            endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
            
            # OpenAI/Langchain Expects base URL for Azure, but users sometimes copy full URLs including /openai/v1/
            # Example endpoint in .env: https://rag22112004.openai.azure.com/openai/v1/
            if endpoint and "/openai/v1/" in endpoint:
                endpoint = endpoint.split("/openai/v1/")[0]
            
            # Ensure it ends with / for consistency
            if endpoint and not endpoint.endswith("/"):
                endpoint += "/"

            deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o")
            print(f"[RAG] Attempting AzureChatOpenAI (endpoint={endpoint}, deployment={deployment})")
            llm = AzureChatOpenAI(
                azure_deployment=deployment,
                openai_api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview"),
                azure_endpoint=endpoint,
                api_key=azure_key,
                temperature=LLM_TEMPERATURE,
                request_timeout=LLM_TIMEOUT_SECONDS,
            )
            print("[RAG] ✅ AzureChatOpenAI initialized successfully")
            return llm, "Azure OpenAI"
        except Exception as e:
            print(f"[RAG] ❌ Could not initialize AzureChatOpenAI: {e}")
            traceback.print_exc()

    if groq_key:
        try:
            from langchain_groq import ChatGroq
            print(f"[RAG] Attempting ChatGroq (model=llama-3.1-8b-instant)")
            llm = ChatGroq(
                model_name="llama-3.1-8b-instant",
                temperature=LLM_TEMPERATURE,
                api_key=groq_key,
                request_timeout=LLM_TIMEOUT_SECONDS,
            )
            print("[RAG] ✅ ChatGroq initialized successfully")
            return llm, "Groq"
        except Exception as e:
            print(f"[RAG] ❌ Could not initialize ChatGroq: {e}")
            traceback.print_exc()

    print("[RAG] ⚠️ No LLM keys found! Responses will use rule-based fallback.")
    return None, None

def _safe(d: Optional[dict], key: str, default=None):
    """Safely get a key from a possibly-None dict."""
    if d is None:
        return default
    val = d.get(key)
    return val if val is not None else default


# ────────────────────────────────────────────────────────────────
#  Format student context  (PRD §5.1 – Unified profile)
# ────────────────────────────────────────────────────────────────

def format_student_context(student_data: Dict[str, Any]) -> str:
    """Convert student data dict into a human-readable context block."""
    parts: List[str] = []

    # Profile
    profile = _safe(student_data, "profile", {})
    if profile:
        name = _safe(profile, "name") or _safe(profile, "firstName", "Student")
        dept = _safe(profile, "department", "")
        dept_code = _safe(profile, "departmentCode", "")
        year = _safe(profile, "currentYear", "")
        sem = _safe(profile, "currentSemester", "")
        skills = ", ".join(_safe(profile, "skills", []))
        goals = _safe(profile, "careerGoals", "Not specified")
        parts.append(
            f"## Student Profile\n"
            f"- Name: {name}\n"
            f"- Department: {dept} ({dept_code})\n"
            f"- Year: {year}, Semester: {sem}\n"
            f"- Skills: {skills or 'None listed'}\n"
            f"- Career Goals: {goals}"
        )

    # Academics
    records = _safe(student_data, "academicRecords", [])
    if records:
        latest = records[0] if isinstance(records[0], dict) else {}
        cgpa = _safe(latest, "cgpa", "N/A")
        semester = _safe(latest, "semester", "N/A")
        parts.append(f"## Academics\n- Current CGPA: {cgpa}\n- Semester: {semester}")

    # Projects
    projects = _safe(student_data, "skillProjects", [])
    if projects:
        lines = []
        for p in projects[:5]:
            title = _safe(p, "title", "Untitled")
            techs = ", ".join(_safe(p, "technologies", []))
            desc = (_safe(p, "description", "") or "")[:120]
            lines.append(f"  • {title} [{techs}] – {desc}")
        parts.append("## Projects\n" + "\n".join(lines))

    # Placement Drives / Opportunities
    drives = _safe(student_data, "placementDrives", [])
    if drives:
        lines = []
        for d in drives[:5]:
            company = _safe(d, "company", "Unknown")
            position = _safe(d, "position", "")
            deadline = _safe(d, "applicationDeadline", "")
            req_skills = ", ".join(_safe(d, "requiredSkills", []))
            lines.append(f"  • {company} – {position} (Deadline: {deadline}) | Requires: {req_skills}")
        parts.append("## Placement Opportunities\n" + "\n".join(lines))

    # Applications
    applications = _safe(student_data, "applications", [])
    if applications:
        lines = []
        for a in applications[:5]:
            company = _safe(a, "company", _safe(_safe(a, "drive", {}), "company", "Unknown"))
            status = _safe(a, "status", "unknown")
            lines.append(f"  • {company} – Status: {status}")
        parts.append("## Applications\n" + "\n".join(lines))

    # Courses
    courses = _safe(student_data, "courses", [])
    if courses:
        names = [_safe(c, "name", "?") for c in courses[:6]]
        parts.append("## Enrolled Courses\n- " + ", ".join(names))

    return "\n\n".join(parts) if parts else "No student data available."


def format_authorized_context(user_role: str, context: Optional[Dict[str, Any]], scope: str) -> str:
    if not context:
        return f"Scope: {scope}\nNo authorized context available."
    if user_role == "student":
        return f"Scope: {scope}\n\n{format_student_context(context)}"
    return f"Scope: {scope}\n\n{json.dumps(context, indent=2, default=str)}"


# ────────────────────────────────────────────────────────────────
#  Placement Readiness Score  (PRD §5.2)
# ────────────────────────────────────────────────────────────────

def compute_placement_readiness(student_data: Dict[str, Any]) -> Dict[str, Any]:
    """Compute a simple Placement Readiness Score (0-100)."""
    if not student_data:
        return {"score": 0, "label": "No Data", "breakdown": {}}

    profile = _safe(student_data, "profile", {})
    records = _safe(student_data, "academicRecords", [])
    projects = _safe(student_data, "skillProjects", [])
    skills = _safe(profile, "skills", [])
    applications = _safe(student_data, "applications", [])

    # Academic (25%)
    cgpa = 0
    if records:
        cgpa = _safe(records[0], "cgpa", 0) or 0
    academic_score = min(cgpa / 10 * 100, 100) * 0.25

    # Skills (25%)
    skill_score = min(len(skills) / 10 * 100, 100) * 0.25

    # Projects (20%)
    project_score = min(len(projects) / 5 * 100, 100) * 0.20

    # Applications (15%) – shows interview engagement
    app_score = min(len(applications) / 3 * 100, 100) * 0.15

    # Learning consistency (15%) – based on having courses
    courses = _safe(student_data, "courses", [])
    learn_score = min(len(courses) / 4 * 100, 100) * 0.15

    total = round(academic_score + skill_score + project_score + app_score + learn_score)
    total = max(0, min(100, total))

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
            "academic": round(academic_score, 1),
            "skills": round(skill_score, 1),
            "projects": round(project_score, 1),
            "applications": round(app_score, 1),
            "learning": round(learn_score, 1),
        },
    }


# ────────────────────────────────────────────────────────────────
#  Skill Gap Analysis  (PRD §5.3)
# ────────────────────────────────────────────────────────────────

def analyze_skill_gaps(student_data: Dict[str, Any]) -> Dict[str, Any]:
    """Compare student skills against placement-drive requirements."""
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

    return {
        "student_skills": _safe(profile, "skills", []),
        "required_skills": list(required),
        "gaps": gaps,
    }


# ────────────────────────────────────────────────────────────────
#  Build a rule-based response when LLM is unavailable
# ────────────────────────────────────────────────────────────────

def _is_general_knowledge_query(query: str) -> bool:
    """Detect if the query is a general knowledge question (not placement-specific)."""
    q = query.lower().strip()
    # General knowledge patterns
    general_patterns = [
        "what is ", "what are ", "explain ", "define ", "how does ",
        "how do ", "tell me about ", "describe ", "difference between",
        "meaning of ", "why is ", "when was ", "who is ", "who are ",
    ]
    # Placement-specific patterns
    placement_patterns = [
        "my placement", "my readiness", "my score", "my skills",
        "my resume", "my project", "my cgpa", "my gpa",
        "should i apply", "am i ready", "skill gap",
        "placement drive", "interview prep", "how to prepare",
    ]
    is_general = any(q.startswith(p) or p in q for p in general_patterns)
    is_placement = any(p in q for p in placement_patterns)
    return is_general and not is_placement


def _build_fallback_guidance(query: str, student_data: Optional[Dict], doc_context: str) -> str:
    """Compose a helpful response purely from student data + doc context."""
    parts: List[str] = []

    # Greeting
    name = "there"
    if student_data:
        profile = _safe(student_data, "profile", {})
        name = _safe(profile, "name") or _safe(profile, "firstName", "there")

    # Check if this is a general knowledge question
    if _is_general_knowledge_query(query):
        parts.append(
            f"Hi **{name}**! You asked: *\"{query}\"*\n\n"
            f"⚠️ I'm currently running without an LLM backend, so I can only answer "
            f"**placement and career-related questions** using your student data.\n\n"
            f"For general knowledge questions like this, please ensure an LLM API key "
            f"(Groq or Azure OpenAI) is configured in the `.env` file.\n\n"
            f"In the meantime, try asking me about:\n"
            f"- Your **placement readiness** score\n"
            f"- **Skill gaps** for upcoming drives\n"
            f"- **Resume** tips\n"
            f"- **Project ideas** to strengthen your profile"
        )
        parts.append("\n---\n*Configure an LLM API key to unlock full AI-powered responses.*")
        return "\n".join(parts)

    # Placement-related fallback: show student data
    parts.append(f"Hi **{name}**! Here's what I found for your question: *\"{query}\"*\n")

    if student_data:
        prs = compute_placement_readiness(student_data)
        parts.append(
            f"### 📊 Your Placement Readiness: **{prs['score']}/100** ({prs['label']})\n"
        )

        gaps = analyze_skill_gaps(student_data)
        if gaps["gaps"]:
            parts.append(
                f"### 🎯 Skill Gaps\n"
                f"You're missing these skills that companies are asking for: **{', '.join(gaps['gaps'][:8])}**.\n"
                f"Consider focusing on 1-2 of these to boost your placement readiness.\n"
            )

        projects = _safe(student_data, "skillProjects", [])
        if len(projects) < 3:
            parts.append(
                f"### 🛠️ Projects\n"
                f"You have **{len(projects)}** project{'s' if len(projects) != 1 else ''}. "
                f"Try to reach at least 3 solid projects — it really strengthens your profile.\n"
            )

        records = _safe(student_data, "academicRecords", [])
        if records:
            cgpa = _safe(records[0], "cgpa", 0)
            if cgpa and cgpa < 7.5:
                parts.append(
                    f"### 📚 Academics\n"
                    f"Your CGPA is **{cgpa}**. Some top-tier companies have a 7.5+ cutoff — "
                    f"focusing on your next semester exam scores can help.\n"
                )

    # Relevant docs from vector DB (only if they seem relevant, skip raw config snippets)
    if doc_context and doc_context.strip():
        # Filter out raw config/setup snippets that aren't useful to students
        clean_lines = []
        for line in doc_context.split("\n"):
            skip_patterns = [".env", "npm install", "pip install", "API_KEY", "ENDPOINT", "DEPLOYMENT"]
            if not any(p.lower() in line.lower() for p in skip_patterns):
                clean_lines.append(line)
        clean_context = "\n".join(clean_lines).strip()
        if clean_context and len(clean_context) > 50:
            parts.append(
                f"### 📄 Relevant Information\n"
                f"{clean_context[:1500]}\n"
            )

    parts.append("---\n*This is a rule-based response (no LLM configured). For richer, personalized guidance, "
                 "configure an LLM API key (Groq or Azure OpenAI) in the `.env` file.*")

    return "\n".join(parts)


# ────────────────────────────────────────────────────────────────
#  Main: Generate Guidance  (PRD §5.6 – Career Guidance Assistant)
# ────────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are SkillSage AI, a highly intelligent and empathetic Career & Placement Mentor for university students. You provide responses that are conversational, insightful, and comprehensive—similar to the experience of interacting with a world-class advisor or a refined AI like ChatGPT.

Your mission is to answer the student's query with precision, while seamlessly weaving in the provided context to make the response deeply personalized.

=== AUTHORIZED SCOPE ===
{scope}

=== STUDENT PROFILE & CONTEXT ===
{student_context}

=== KNOWLEDGE BASE / PLACEMENT DOCUMENTS ===
{doc_context}

### THE STUDENT'S QUESTION:
"{query}"

### INTERACTION GUIDELINES:
1. **Prioritize the User Message**: Address the specific question asked immediately and directly. Do not provide a generic career overview if the user is asking about a specific technology, company, or concept.
2. **Seamless Personalization**: Use the **STUDENT PROFILE** to tailor your answer. If the student asks about a technology they already know, acknowledge their expertise. If they ask about something new, explain how it complements their existing skills.
3. **Use the Knowledge Base**: If the **DOCUMENT CONTEXT** contains relevant placement rules, company details, or roadmaps, incorporate them naturally into your guidance.
4. **Natural & Engaging Tone**: Avoid robotic lists or dry data reporting. Use a warm, professional, and encouraging tone. Use phrases like "Given your strong background in..." or "You're in a great position to..."
5. **Rich Markdown Formatting**: Use headers, bold text, and bullet points to ensure the response is elegant and easy to scan.
6. **No "Meta" Talk**: Do not mention "contexts", "database results", or "retrieved documents". The student should feel they are talking to a knowledgeable mentor who simply knows their profile.
7. **Actionable Next Steps**: Whenever appropriate, conclude with 1-2 specific, high-value recommendations (e.g., "I recommend applying for the upcoming X drive since you meet all criteria," or "Try adding a small project in Y to bridge your current skill gap").

Be the mentor that helps this student land their dream job!"""


def _get_llm_by_provider(provider: str):
    """Get a specific LLM provider without fallback — used for per-request failover."""
    if provider == "azure":
        azure_key = os.getenv("AZURE_OPENAI_API_KEY")
        if not azure_key:
            return None
        try:
            from langchain_openai import AzureChatOpenAI
            endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
            if endpoint and "/openai/v1/" in endpoint:
                endpoint = endpoint.split("/openai/v1/")[0]
            if endpoint and not endpoint.endswith("/"):
                endpoint += "/"
            return AzureChatOpenAI(
                azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o"),
                openai_api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview"),
                azure_endpoint=endpoint,
                api_key=azure_key,
                temperature=LLM_TEMPERATURE,
                request_timeout=LLM_TIMEOUT_SECONDS,
            )
        except Exception:
            return None
    if provider == "groq":
        groq_key = os.getenv("GROQ_API_KEY")
        if not groq_key:
            return None
        try:
            from langchain_groq import ChatGroq
            return ChatGroq(
                model_name="llama-3.1-8b-instant",
                temperature=LLM_TEMPERATURE,
                api_key=groq_key,
                request_timeout=LLM_TIMEOUT_SECONDS,
            )
        except Exception:
            return None
    return None


async def _invoke_with_failover(chat_messages: list) -> Optional[str]:
    """Try Azure → Groq → None, independently per request.

    This is better than the original approach which decided the provider
    once at init time. If Azure has a transient outage, we now fall back
    to Groq for that specific request instead of failing entirely.
    """
    for provider in ["azure", "groq"]:
        llm = _get_llm_by_provider(provider)
        if not llm:
            continue
        try:
            start = time.perf_counter()
            response = await asyncio.wait_for(
                llm.ainvoke(chat_messages),
                timeout=LLM_TIMEOUT_SECONDS,
            )
            elapsed = time.perf_counter() - start
            print(f"[RAG] ✅ {provider} responded in {elapsed:.2f}s")
            return response.content
        except asyncio.TimeoutError:
            print(f"[RAG] ⏱️ {provider} timed out after {LLM_TIMEOUT_SECONDS}s, trying next provider…")
        except Exception as e:
            print(f"[RAG] ❌ {provider} failed: {e}, trying next provider…")
    return None


async def _stream_with_failover(chat_messages: list) -> AsyncIterator[str]:
    """Streaming version of failover — yields chunks as they arrive."""
    for provider in ["azure", "groq"]:
        llm = _get_llm_by_provider(provider)
        if not llm:
            continue
        try:
            async for chunk in llm.astream(chat_messages):
                if chunk.content:
                    yield chunk.content
            return  # success — don't try next provider
        except Exception as e:
            print(f"[RAG] ❌ {provider} streaming failed: {e}, trying next provider…")
    # If all providers fail, yield nothing (caller handles fallback)


async def generate_guidance(
    user_id: str,
    query: str,
    student_data: Optional[Dict[str, Any]] = None,
    messages: Optional[List[Dict[str, str]]] = None,
    user_role: str = "student",
    institution_id: Optional[str] = None,
) -> str:
    """Generate RAG-enhanced placement guidance."""

    # ── Cache check FIRST – before any DB/LLM calls ──
    # Key is intentionally based on identity + query only, NOT on the resolved
    # student-data dict (which serialises ObjectIds/datetimes differently each
    # fetch and would cause a cache miss on every repeated request).
    response_cache_key = build_cache_key(
        "ai-response",
        user_id,
        user_role,
        institution_id,
        query,
        messages[-6:] if messages else [],
    )
    cached_response = await get_json(response_cache_key)
    if cached_response:
        print(f"[RAG] Cache HIT – returning cached response for: {query[:60]}")
        return cached_response

    print(f"[RAG] Cache MISS – fetching context and calling LLM for: {query[:60]}")

    async def _resolve_context():
        if student_data is not None:
            return student_data, "Context provided by gateway."
        return await fetch_role_scoped_context(
            user_id=user_id,
            user_role=user_role,
            institution_id=institution_id,
            query=query,
        )

    context_task = asyncio.create_task(_resolve_context())
    retrieval_task = asyncio.create_task(query_vector_db(query))

    resolved_context, scope = await context_task
    context_data, scope = resolved_context, scope
    try:
        doc_context = await retrieval_task
    except Exception as e:
        print(f"[RAG] Vector DB query error: {e}")
        doc_context = ""

    # ── Token budget control: truncate contexts before they blow the LLM window ──
    student_context = _truncate_context(
        format_authorized_context(user_role, context_data, scope),
        max_chars=MAX_CONTEXT_CHARS,
    )
    doc_context = _truncate_context(doc_context, max_chars=MAX_CONTEXT_CHARS // 2)

    # ── Build chat messages ──
    sys_msg_content = SYSTEM_PROMPT.format(
        scope=scope,
        student_context=student_context,
        doc_context=doc_context,
        query=query,
    )
    chat_messages = [SystemMessage(content=sys_msg_content)]
    if messages:
        for msg in messages[-6:]:
            if msg.get("role") == "user":
                chat_messages.append(HumanMessage(content=msg.get("content", "")))
            elif msg.get("role") == "assistant":
                chat_messages.append(AIMessage(content=msg.get("content", "")))
    chat_messages.append(HumanMessage(content=query))

    # ── Per-request failover: Azure → Groq → rule-based ──
    llm_response = await _invoke_with_failover(chat_messages)
    if llm_response:
        await set_json(response_cache_key, llm_response, ttl_seconds=600)
        return llm_response

    print("[RAG] All LLM providers failed, using rule-based fallback")
    fallback = _build_fallback_guidance(query, context_data, doc_context)
    await set_json(response_cache_key, fallback, ttl_seconds=300)
    return fallback


async def generate_guidance_stream(
    user_id: str,
    query: str,
    student_data: Optional[Dict[str, Any]] = None,
    messages: Optional[List[Dict[str, str]]] = None,
    user_role: str = "student",
    institution_id: Optional[str] = None,
) -> AsyncIterator[str]:
    """Streaming version of generate_guidance — yields chunks as they arrive from the LLM."""

    async def _resolve_context():
        if student_data is not None:
            return student_data, "Context provided by gateway."
        return await fetch_role_scoped_context(
            user_id=user_id,
            user_role=user_role,
            institution_id=institution_id,
            query=query,
        )

    context_task = asyncio.create_task(_resolve_context())
    retrieval_task = asyncio.create_task(query_vector_db(query))

    resolved_context, scope = await context_task
    context_data = resolved_context
    try:
        doc_context = await retrieval_task
    except Exception:
        doc_context = ""

    student_context = _truncate_context(
        format_authorized_context(user_role, context_data, scope),
        max_chars=MAX_CONTEXT_CHARS,
    )
    doc_context = _truncate_context(doc_context, max_chars=MAX_CONTEXT_CHARS // 2)

    sys_msg_content = SYSTEM_PROMPT.format(
        scope=scope,
        student_context=student_context,
        doc_context=doc_context,
        query=query,
    )
    chat_messages = [SystemMessage(content=sys_msg_content)]
    if messages:
        for msg in messages[-6:]:
            if msg.get("role") == "user":
                chat_messages.append(HumanMessage(content=msg.get("content", "")))
            elif msg.get("role") == "assistant":
                chat_messages.append(AIMessage(content=msg.get("content", "")))
    chat_messages.append(HumanMessage(content=query))

    streamed_any = False
    async for chunk in _stream_with_failover(chat_messages):
        streamed_any = True
        yield chunk

    if not streamed_any:
        yield _build_fallback_guidance(query, context_data, doc_context)


# ────────────────────────────────────────────────────────────────
#  Recommendations  (PRD §5.7 – Eligibility + Guidance)
# ────────────────────────────────────────────────────────────────

async def generate_recommendations(
    user_id: str,
    student_data: Optional[Dict[str, Any]] = None,
    user_role: str = "student",
    institution_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Generate actionable recommendations based on student status."""
    if student_data is None:
        student_data, _ = await fetch_role_scoped_context(
            user_id=user_id,
            user_role=user_role,
            institution_id=institution_id,
        )

    if not student_data:
        return []

    recommendations: List[Dict[str, Any]] = []
    profile = _safe(student_data, "profile", {})
    records = _safe(student_data, "academicRecords", [])
    projects = _safe(student_data, "skillProjects", [])
    courses = _safe(student_data, "courses", [])
    applications = _safe(student_data, "applications", [])

    # ── Placement Readiness Score ──
    prs = compute_placement_readiness(student_data)
    recommendations.append({
        "type": "readiness",
        "priority": "high" if prs["score"] < 50 else "medium",
        "title": f"Placement Readiness: {prs['score']}/100 ({prs['label']})",
        "message": (
            f"Your placement readiness score is {prs['score']}/100. "
            f"Breakdown — Academic: {prs['breakdown'].get('academic', 0)}, "
            f"Skills: {prs['breakdown'].get('skills', 0)}, "
            f"Projects: {prs['breakdown'].get('projects', 0)}, "
            f"Applications: {prs['breakdown'].get('applications', 0)}, "
            f"Learning: {prs['breakdown'].get('learning', 0)}."
        ),
    })

    # ── CGPA Check ──
    if records:
        cgpa = _safe(records[0], "cgpa", 0) or 0
        if cgpa < 7.5:
            recommendations.append({
                "type": "academic",
                "priority": "high",
                "title": "Improve Academic Performance",
                "message": (
                    f"Your current CGPA ({cgpa}) is below the 7.5 threshold "
                    f"preferred by many tier-1 companies. Prioritise your upcoming exams."
                ),
            })
        elif cgpa >= 8.5:
            recommendations.append({
                "type": "academic",
                "priority": "low",
                "title": "Strong Academics ✨",
                "message": (
                    f"Your CGPA of {cgpa} is excellent. "
                    f"Consider applying for research opportunities or competitive programs."
                ),
            })

    # ── Project Portfolio ──
    if len(projects) < 3:
        recommendations.append({
            "type": "project",
            "priority": "high" if len(projects) < 2 else "medium",
            "title": "Build Your Project Portfolio",
            "message": (
                f"You have {len(projects)} project{'s' if len(projects) != 1 else ''}. "
                f"Aim for at least 3 strong projects — consider a full-stack app, "
                f"a data/ML project, or an open-source contribution."
            ),
        })

    # ── Skill Gap Analysis ──
    gaps = analyze_skill_gaps(student_data)
    if gaps["gaps"]:
        recommendations.append({
            "type": "skill",
            "priority": "high" if len(gaps["gaps"]) > 3 else "medium",
            "title": "Skill Gaps Detected",
            "message": (
                f"Upcoming placement drives require skills you haven't listed: "
                f"**{', '.join(gaps['gaps'][:6])}**. "
                f"Pick 1-2 to learn this month."
            ),
        })

    # ── Application Activity ──
    if not applications:
        recommendations.append({
            "type": "placement",
            "priority": "medium",
            "title": "Start Applying",
            "message": "You haven't applied to any placement drives yet. Check the active drives and submit your applications.",
        })

    return recommendations


# ────────────────────────────────────────────────────────────────
#  Resume Analysis Helper  (PRD §5.4)
# ────────────────────────────────────────────────────────────────

RESUME_PROMPT = """You are an expert resume reviewer and career coach. Analyze the following resume and provide a detailed evaluation.

RESUME:
\"\"\"
{resume_text}
\"\"\"

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{{
  "overallScore": <number 0-100>,
  "scoreLabel": "<Excellent|Good|Average|Needs Improvement|Poor>",
  "sections": [
    {{
      "name": "<section name like Contact Info, Summary, Experience, Education, Skills, Projects, Certifications>",
      "score": <number 0-100>,
      "status": "<complete|good|needs-work|missing>",
      "feedback": "<one sentence feedback>"
    }}
  ],
  "atsScore": <number 0-100>,
  "suggestions": [
    {{
      "type": "<critical|warning|info>",
      "title": "<short title>",
      "description": "<actionable advice in 1-2 sentences>",
      "impact": "<High|Medium|Low>"
    }}
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "keywords": {{
    "found": ["<keyword1>", "<keyword2>"],
    "missing": ["<keyword1>", "<keyword2>"]
  }},
  "summary": "<2-3 sentence overall assessment>"
}}

Evaluate based on:
1. ATS compatibility (keywords, formatting, standard sections)
2. Content quality (action verbs, quantified achievements, relevance)
3. Structure (clear sections, proper organization, length appropriateness)
4. Skills presentation (technical skills, soft skills, certifications)
5. Overall impression for a recruiter

Be specific and actionable in your suggestions. Score honestly.
"""

async def analyze_resume_text(resume_text: str, student_data: Optional[Dict] = None) -> Dict[str, Any]:
    """Analyze resume text and return structured feedback."""
    llm, provider_name = _get_llm()
    if llm:
        try:
            prompt = ChatPromptTemplate.from_template(RESUME_PROMPT)
            chain = prompt | llm
            response = await chain.ainvoke({"resume_text": resume_text})
            
            import json, re
            content = response.content
            match = re.search(r'\{[\s\S]*\}', content)
            if match:
                return json.loads(match.group(0))
            return json.loads(content)
        except Exception as e:
            print(f"[RAG] LLM resume analysis failed, falling back to rule-based: {e}")

    # Fallback to rule-based
    from skill_extractor import extract_skills
    extracted = await extract_skills(resume_text)
    student_skills = []
    if student_data:
        profile = _safe(student_data, "profile", {})
        student_skills = _safe(profile, "skills", [])

    missing_vs_profile = [s for s in student_skills if s.lower() not in [e.lower() for e in extracted]]

    score = 50
    if len(extracted) >= 5: score += 15
    if len(extracted) >= 10: score += 10
    if len(resume_text) > 500: score += 10
    if len(resume_text) > 1500: score += 5
    score = min(score, 100)

    label = "Needs Improvement"
    if score >= 80: label = "Excellent"
    elif score >= 60: label = "Good"

    return {
        "overallScore": score,
        "scoreLabel": label,
        "sections": [
            {"name": "Content", "score": score, "status": "good" if score >= 60 else "needs-work", "feedback": "Consider expanding details."}
        ],
        "atsScore": score - 10,
        "suggestions": [
            {"type": "info", "title": "List Technical Skills", "description": "Ensure you list all technical skills prominently.", "impact": "High"}
        ],
        "strengths": [],
        "keywords": {"found": extracted, "missing": missing_vs_profile},
        "summary": "Rule-based analysis completed. For a richer summary, configure an LLM API key."
    }


RESUME_JD_PROMPT = """You are an expert ATS (Applicant Tracking System) analyzer and recruitment specialist. Analyze how well this resume matches the given job description.

RESUME:
\"\"\"
{resume_text}
\"\"\"

JOB DESCRIPTION:
\"\"\"
{job_description}
\"\"\"

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{{
    "overallMatch": <number 0-100>,
    "atsScore": <number 0-100>,
    "matchLabel": "<Excellent Match|Good Match|Moderate Match|Weak Match|Poor Match>",
    "keywordMatch": {{
        "found": ["<keyword1>", "<keyword2>"],
        "missing": ["<keyword1>", "<keyword2>"],
        "matchPercentage": <number 0-100>
    }},
    "skillsMatch": {{
        "matched": ["<skill1>", "<skill2>"],
        "missing": ["<skill1>", "<skill2>"],
        "recommended": ["<skill1>", "<skill2>"],
        "matchPercentage": <number 0-100>
    }},
    "experienceMatch": {{
        "score": <number 0-100>,
        "feedback": "<1-2 sentences>"
    }},
    "educationMatch": {{
        "score": <number 0-100>,
        "feedback": "<1-2 sentences>"
    }},
    "suggestions": [
        {{
            "type": "<critical|warning|info>",
            "title": "<short title>",
            "description": "<actionable advice>",
            "impact": "<High|Medium|Low>",
            "priority": <number 1-10>
        }}
    ],
    "strengths": ["<strength 1>", "<strength 2>"],
    "improvements": [
        {{
            "section": "<Resume section>",
            "current": "<What needs improvement>",
            "suggested": "<How to improve it>",
            "impact": "<High|Medium|Low>"
        }}
    ],
    "summary": "<2-3 sentence overall assessment comparing resume to JD>"
}}
"""


async def analyze_resume_with_jd(
        resume_text: str,
        job_description: str,
        student_data: Optional[Dict] = None,
) -> Dict[str, Any]:
        llm, provider_name = _get_llm()
        if llm:
                try:
                        prompt = ChatPromptTemplate.from_template(RESUME_JD_PROMPT)
                        chain = prompt | llm
                        response = await chain.ainvoke({"resume_text": resume_text, "job_description": job_description})
                        content = response.content
                        match = re.search(r'\{[\s\S]*\}', content)
                        if match:
                                return json.loads(match.group(0))
                        return json.loads(content)
                except Exception as e:
                        print(f"[RAG] LLM resume-vs-JD analysis failed, falling back to rule-based: {e}")

        from skill_extractor import extract_skills

        resume_skills = await extract_skills(resume_text)
        jd_skills = await extract_skills(job_description)
        resume_skill_set = {skill.lower() for skill in resume_skills}
        jd_skill_set = {skill.lower() for skill in jd_skills}
        matched = sorted(skill for skill in jd_skill_set if skill in resume_skill_set)
        missing = sorted(skill for skill in jd_skill_set if skill not in resume_skill_set)
        match_percentage = round((len(matched) / max(len(jd_skill_set), 1)) * 100)

        return {
                "overallMatch": match_percentage,
                "atsScore": max(match_percentage - 5, 0),
                "matchLabel": "Good Match" if match_percentage >= 70 else "Moderate Match" if match_percentage >= 45 else "Weak Match",
                "keywordMatch": {
                        "found": matched[:10],
                        "missing": missing[:10],
                        "matchPercentage": match_percentage,
                },
                "skillsMatch": {
                        "matched": matched[:10],
                        "missing": missing[:10],
                        "recommended": missing[:5],
                        "matchPercentage": match_percentage,
                },
                "experienceMatch": {
                        "score": match_percentage,
                        "feedback": "Rule-based estimate from overlap between resume and job-description skills.",
                },
                "educationMatch": {
                        "score": 60,
                        "feedback": "Education relevance was not deeply parsed in fallback mode.",
                },
                "suggestions": [
                        {
                                "type": "warning" if missing else "info",
                                "title": "Close keyword gaps",
                                "description": "Add missing role-specific keywords with evidence from your actual projects and experience.",
                                "impact": "High",
                                "priority": 8,
                        }
                ],
                "strengths": matched[:5],
                "improvements": [
                        {
                                "section": "Skills",
                                "current": "Some role-specific keywords are absent.",
                                "suggested": "Mirror the job description terminology where it truthfully matches your experience.",
                                "impact": "High",
                        }
                ] if missing else [],
                "summary": "Rule-based resume-vs-JD analysis completed. Configure an LLM for deeper semantic matching.",
        }
