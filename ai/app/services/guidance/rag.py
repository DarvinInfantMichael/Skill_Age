"""
RAG pipeline v2: placement guidance, recommendations, readiness scoring, skill gap analysis.

Improvements over v1:
- HyDE (Hypothetical Document Embeddings): generates a hypothetical answer first,
  embeds it for retrieval — dramatically improves recall for vague queries
- Query intent classification: routes queries to the right context sections
- Chain-of-thought context injection: pre-computed analytics (readiness, gaps)
  are injected as structured reasoning context before the LLM sees the question
- Conversation-aware re-ranking: recent chat history influences which context
  sections are prioritized
- Richer, more directive system prompt with explicit reasoning steps
- CGPA trend analysis: detects improving/declining academic trajectory
- Project quality signals: tech diversity, recency, completion status
- Stronger fallback with full analytics even without LLM
"""
import asyncio
import json
import re
import time
from typing import Any, AsyncIterator, Dict, List, Optional

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from app.core.cache import build_cache_key, get_json, normalize_query, set_json
from app.core.config import settings
from app.services.context.student import fetch_role_scoped_context
from app.services.retrieval.vector_db import query_vector_db, query_vector_db_with_semantic_cache

LLM_TIMEOUT = settings.LLM_TIMEOUT_SECONDS
LLM_TEMP = settings.LLM_TEMPERATURE
MAX_CTX = settings.MAX_CONTEXT_CHARS

# ── Query intent taxonomy ─────────────────────────────────────────
_INTENT_MAP: Dict[str, List[str]] = {
    "placement":    ["placement", "job", "company", "apply", "drive", "recruit", "offer", "ctc", "salary", "hire"],
    "interview":    ["interview", "round", "technical", "hr", "coding test", "assessment", "prepare", "tcs", "infosys", "wipro"],
    "resume":       ["resume", "cv", "profile", "ats", "format", "linkedin", "github"],
    "academic":     ["cgpa", "grade", "marks", "semester", "exam", "study", "course", "sgpa", "academic"],
    "project":      ["project", "build", "create", "develop", "portfolio", "github", "idea"],
    "skill":        ["skill", "learn", "technology", "tech", "certification", "course", "gap"],
    "coding":       ["leetcode", "dsa", "algorithm", "data structure", "competitive", "solve", "problem"],
    "career":       ["career", "path", "frontend", "backend", "devops", "data science", "fullstack", "choose"],
    "rejection":    ["reject", "rejected", "fail", "wrong", "improve", "feedback"],
}


def classify_intent(query: str) -> List[str]:
    """Return ordered list of matched intents for a query."""
    q = query.lower()
    matched = []
    for intent, keywords in _INTENT_MAP.items():
        if any(kw in q for kw in keywords):
            matched.append(intent)
    return matched if matched else ["general"]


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


# ── HyDE: Hypothetical Document Embeddings ───────────────────────

_HYDE_PROMPT = """You are a placement advisor. Write a SHORT (3-5 sentence) hypothetical answer to this student question as if you already had all their data. Be specific about skills, projects, and actions. Do NOT ask for more info.

Question: {query}

Hypothetical answer:"""


async def _generate_hyde_query(query: str) -> str:
    """
    Generate a hypothetical answer to the query, then use THAT as the
    retrieval query. HyDE dramatically improves recall for vague queries
    because the hypothetical answer is closer in embedding space to
    relevant documents than the raw question.
    Disabled via HYDE_ENABLED=0 env var.
    """
    if not settings.HYDE_ENABLED:
        return query
    llm = _get_llm_by_provider("azure") or _get_llm_by_provider("groq")
    if not llm:
        return query  # fallback: use original query
    try:
        prompt = _HYDE_PROMPT.format(query=query)
        response = await asyncio.wait_for(
            llm.ainvoke([HumanMessage(content=prompt)]),
            timeout=8,  # short timeout — this is a pre-retrieval step
        )
        hypothetical = response.content.strip()
        if hypothetical:
            # Combine original query + hypothetical for best of both
            return f"{query}\n\n{hypothetical}"
    except Exception as e:
        print(f"[RAG] HyDE generation skipped: {e}")
    return query


def _build_retrieval_query(query: str, messages: Optional[List[Dict[str, str]]]) -> str:
    """
    Build an enriched retrieval query by incorporating recent conversation context.
    This helps retrieve documents relevant to the ongoing conversation, not just
    the isolated current message.
    """
    if not messages:
        return query
    # Take last 2 user messages for context
    recent_user_msgs = [
        m.get("content", "") for m in messages[-4:]
        if m.get("role") == "user" and m.get("content")
    ][-2:]
    if not recent_user_msgs:
        return query
    context_snippet = " ".join(recent_user_msgs[-1:])  # just the last one
    if len(context_snippet) > 200:
        context_snippet = context_snippet[:200]
    return f"{query} {context_snippet}".strip()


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


def _cgpa_trend(records: List[Dict]) -> str:
    """Detect academic trajectory from semester records."""
    if len(records) < 2:
        return ""
    cgpas = [r.get("cgpa") for r in records[:4] if r.get("cgpa")]
    if len(cgpas) < 2:
        return ""
    # records are sorted newest-first
    recent, older = float(cgpas[0]), float(cgpas[-1])
    diff = recent - older
    if diff >= 0.3:
        return f" (📈 improving trend: +{diff:.1f})"
    if diff <= -0.3:
        return f" (📉 declining trend: {diff:.1f})"
    return " (→ stable)"


def _project_quality_signal(projects: List[Dict]) -> str:
    """Summarize project portfolio quality."""
    if not projects:
        return "No projects yet."
    completed = [p for p in projects if (p.get("status") or "").lower() in ("completed", "done", "live")]
    all_techs: set = set()
    for p in projects:
        for t in p.get("technologies", []):
            all_techs.add(t.lower())
    lines = []
    lines.append(f"{len(projects)} project(s), {len(completed)} completed, {len(all_techs)} unique technologies")
    if projects:
        lines.append("Recent: " + ", ".join(p.get("title", "?") for p in projects[:3]))
    return "; ".join(lines)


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
                f"\n- Coding Practice: {_safe(coding, 'totalSolved', 0)} solved "
                f"(Easy: {_safe(coding, 'easy', 0)}, Medium: {_safe(coding, 'medium', 0)}, "
                f"Hard: {_safe(coding, 'hard', 0)}), Streak: {_safe(coding, 'streak', 0)}, "
                f"Ranking: {_safe(coding, 'ranking', 'N/A')}"
            )
        certs = _safe(profile, "certifications", [])
        cert_str = ", ".join(c.get("name", str(c)) if isinstance(c, dict) else str(c) for c in certs[:4]) if certs else "None"
        parts.append(
            f"## Student Profile\n"
            f"- Name: {name}\n"
            f"- Department: {_safe(profile, 'department', 'N/A')}\n"
            f"- Year: {_safe(profile, 'currentYear', 'N/A')}, Semester: {_safe(profile, 'currentSemester', 'N/A')}\n"
            f"- Skills ({len(_safe(profile, 'skills', []))} total): {skills or 'None listed'}\n"
            f"- Career Goals: {goals}\n"
            f"- Certifications: {cert_str}{coding_info}"
        )

    records = _safe(student_data, "academicRecords", [])
    if records:
        latest = records[0] if isinstance(records[0], dict) else {}
        trend = _cgpa_trend(records)
        sem_history = " | ".join(
            f"S{r.get('semester')}: {r.get('cgpa')}" for r in records[:4] if r.get("cgpa")
        )
        parts.append(
            f"## Academics\n"
            f"- Current CGPA: {_safe(latest, 'cgpa', 'N/A')}{trend}\n"
            f"- Latest SGPA: {_safe(latest, 'sgpa', 'N/A')}\n"
            f"- History: {sem_history}"
        )

    projects = _safe(student_data, "skillProjects", [])
    if projects:
        quality = _project_quality_signal(projects)
        lines = [
            f"  • {_safe(p, 'title', 'Untitled')} [{', '.join(_safe(p, 'technologies', []))}]"
            f"{' ✅' if (p.get('status') or '').lower() in ('completed', 'done', 'live') else ''}"
            for p in projects[:6]
        ]
        parts.append(f"## Projects — {quality}\n" + "\n".join(lines))

    drives = _safe(student_data, "placementDrives", [])
    if drives:
        lines = [
            f"  • {_safe(d, 'company', 'Unknown')} – {_safe(d, 'position', '')} "
            f"| CTC: {_safe(d, 'ctc', 'N/A')} "
            f"| Requires: {', '.join(_safe(d, 'requiredSkills', []))}"
            f"| Deadline: {str(_safe(d, 'applicationDeadline', ''))[:10]}"
            for d in drives[:5]
        ]
        parts.append(f"## Active Placement Drives ({len(drives)})\n" + "\n".join(lines))

    applications = _safe(student_data, "applications", [])
    if applications:
        lines = [
            f"  • {_safe(a, 'company', 'Unknown')} – {_safe(a, 'position', '')} → **{_safe(a, 'status', 'unknown')}**"
            for a in applications[:5]
        ]
        parts.append(f"## Applications ({len(applications)})\n" + "\n".join(lines))

    courses = _safe(student_data, "courses", [])
    if courses:
        parts.append("## Enrolled Courses\n- " + ", ".join(_safe(c, "name", "?") for c in courses[:8]))

    experiences = _safe(student_data, "experiences", [])
    if experiences:
        lines = [
            f"  • {_safe(e, 'company', '?')} ({_safe(e, 'position', '?')}): "
            f"{len(_safe(e, 'rounds', []))} rounds, outcome: {_safe(e, 'outcome', 'N/A')}"
            for e in experiences[:3]
        ]
        parts.append("## Interview Experiences\n" + "\n".join(lines))

    return "\n\n".join(parts) if parts else "No student data available."


def format_authorized_context(user_role: str, context: Optional[Dict], scope: str) -> str:
    if not context:
        return f"Scope: {scope}\nNo authorized context available."
    if user_role == "student":
        return f"Scope: {scope}\n\n{format_student_context(context)}"
    return f"Scope: {scope}\n\n{json.dumps(context, indent=2, default=str)}"


def build_analytics_context(student_data: Optional[Dict[str, Any]]) -> str:
    """
    Pre-compute all analytics and inject as structured reasoning context.
    This gives the LLM grounded numbers to reason from, not raw data to parse.
    """
    if not student_data:
        return ""
    prs = compute_placement_readiness(student_data)
    gaps = analyze_skill_gaps(student_data)

    profile = _safe(student_data, "profile", {})
    records = _safe(student_data, "academicRecords", [])
    projects = _safe(student_data, "skillProjects", [])
    applications = _safe(student_data, "applications", [])
    drives = _safe(student_data, "placementDrives", [])

    cgpa = _safe(records[0], "cgpa", None) if records else None
    trend = _cgpa_trend(records)

    # Eligibility check: which drives does the student meet CGPA criteria for?
    eligible_drives = []
    ineligible_drives = []
    for d in drives:
        criteria = _safe(d, "eligibilityCriteria", {}) or {}
        min_cgpa = criteria.get("minCGPA") or criteria.get("cgpa") or 0
        try:
            min_cgpa = float(min_cgpa)
        except Exception:
            min_cgpa = 0
        if cgpa and float(cgpa) >= min_cgpa:
            eligible_drives.append(_safe(d, "company", "?"))
        elif min_cgpa > 0:
            ineligible_drives.append(f"{_safe(d, 'company', '?')} (needs {min_cgpa})")

    applied_companies = {_safe(a, "company", "") for a in applications}
    unapplied = [d for d in drives if _safe(d, "company", "") not in applied_companies]

    lines = [
        "## Pre-Computed Analytics (use these numbers directly)",
        f"- Placement Readiness Score: {prs['score']}/100 ({prs['label']})",
        f"  Breakdown → Academic: {prs['breakdown'].get('academic', 0):.1f} | "
        f"Skills: {prs['breakdown'].get('skills', 0):.1f} | "
        f"Projects: {prs['breakdown'].get('projects', 0):.1f} | "
        f"Applications: {prs['breakdown'].get('applications', 0):.1f} | "
        f"Learning: {prs['breakdown'].get('learning', 0):.1f}",
        f"- CGPA: {cgpa or 'N/A'}{trend}",
        f"- Skill Gaps for active drives: {', '.join(gaps['gaps'][:8]) or 'None — good coverage!'}",
        f"- Projects: {len(projects)} (target: 3+)",
        f"- Eligible drives: {', '.join(eligible_drives) or 'Check criteria'}",
        f"- Not yet applied to: {len(unapplied)} drive(s)",
    ]
    if ineligible_drives:
        lines.append(f"- Currently ineligible for: {', '.join(ineligible_drives[:3])}")

    coding = _safe(profile, "codingStats", {})
    if coding:
        total = _safe(coding, "totalSolved", 0) or 0
        if total < 50:
            lines.append(f"- Coding: Only {total} problems solved — needs significant improvement for tech interviews")
        elif total < 150:
            lines.append(f"- Coding: {total} problems solved — moderate, focus on medium/hard")
        else:
            lines.append(f"- Coding: {total} problems solved — strong foundation")

    return "\n".join(lines)


# ── Placement Readiness Score ────────────────────────────────────

def compute_placement_readiness(student_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Weighted readiness score with 6 dimensions (v2 adds coding practice).
    Weights: Academic 22%, Skills 22%, Projects 18%, Applications 13%,
             Learning 13%, Coding 12%
    """
    if not student_data:
        return {"score": 0, "label": "No Data", "breakdown": {}}
    profile = _safe(student_data, "profile", {})
    records = _safe(student_data, "academicRecords", [])
    projects = _safe(student_data, "skillProjects", [])
    skills = _safe(profile, "skills", [])
    applications = _safe(student_data, "applications", [])
    courses = _safe(student_data, "courses", [])
    coding = _safe(profile, "codingStats", {}) or {}

    cgpa = _safe(records[0], "cgpa", 0) if records else 0
    academic = min((cgpa or 0) / 10 * 100, 100) * 0.22
    skill_s = min(len(skills) / 10 * 100, 100) * 0.22

    # Project quality: completed projects worth more
    completed = sum(1 for p in projects if (p.get("status") or "").lower() in ("completed", "done", "live"))
    project_raw = min((len(projects) * 0.6 + completed * 0.4) / 5 * 100, 100)
    project_s = project_raw * 0.18

    app_s = min(len(applications) / 3 * 100, 100) * 0.13
    learn_s = min(len(courses) / 4 * 100, 100) * 0.13

    # Coding practice score
    total_solved = _safe(coding, "totalSolved", 0) or 0
    medium_solved = _safe(coding, "medium", 0) or 0
    hard_solved = _safe(coding, "hard", 0) or 0
    coding_raw = min(
        (total_solved * 0.5 + medium_solved * 0.3 + hard_solved * 0.2) / 150 * 100,
        100,
    )
    coding_s = coding_raw * 0.12

    total = max(0, min(100, round(academic + skill_s + project_s + app_s + learn_s + coding_s)))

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
            "coding": round(coding_s, 1),
        },
    }


# ── Skill Gap Analysis ───────────────────────────────────────────

def analyze_skill_gaps(student_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Enhanced skill gap analysis with:
    - Per-drive gap breakdown
    - Skill overlap percentage
    - Priority ranking (skills missing from most drives first)
    """
    if not student_data:
        return {"gaps": [], "student_skills": [], "required_skills": [], "overlap_pct": 0}
    profile = _safe(student_data, "profile", {})
    student_skills = {s.lower() for s in _safe(profile, "skills", [])}
    drives = _safe(student_data, "placementDrives", [])

    # Count how many drives need each skill
    skill_demand: Dict[str, int] = {}
    for d in drives:
        for s in _safe(d, "requiredSkills", []):
            s_lower = s.lower()
            skill_demand[s_lower] = skill_demand.get(s_lower, 0) + 1

    all_required = set(skill_demand.keys())
    gaps_set = all_required - student_skills

    # Sort gaps by demand (most-needed first)
    gaps_sorted = sorted(gaps_set, key=lambda s: skill_demand.get(s, 0), reverse=True)

    overlap_pct = round(
        len(student_skills.intersection(all_required)) / max(len(all_required), 1) * 100
    )

    return {
        "student_skills": list(_safe(profile, "skills", [])),
        "required_skills": list(all_required),
        "gaps": gaps_sorted,
        "overlap_pct": overlap_pct,
        "skill_demand": skill_demand,
    }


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
        parts.append(
            f"Breakdown — Academic: {prs['breakdown'].get('academic', 0):.1f} | "
            f"Skills: {prs['breakdown'].get('skills', 0):.1f} | "
            f"Projects: {prs['breakdown'].get('projects', 0):.1f}\n"
        )
        gaps = analyze_skill_gaps(student_data)
        if gaps["gaps"]:
            parts.append(f"### 🎯 Skill Gaps\nMissing for active drives: **{', '.join(gaps['gaps'][:8])}**\n")
        records = _safe(student_data, "academicRecords", [])
        if records:
            trend = _cgpa_trend(records)
            cgpa = _safe(records[0], "cgpa", "N/A")
            parts.append(f"### 📚 Academics\nCGPA: **{cgpa}**{trend}\n")
        projects = _safe(student_data, "skillProjects", [])
        if len(projects) < 3:
            parts.append(f"### 🛠️ Projects\nYou have **{len(projects)}** project(s). Aim for at least 3.\n")
    if doc_context and len(doc_context.strip()) > 50:
        parts.append(f"### 📄 Relevant Information\n{doc_context[:1500]}\n")
    parts.append("---\n*Rule-based response — configure an LLM API key for richer guidance.*")
    return "\n".join(parts)


# ── System prompt ────────────────────────────────────────────────

_SYSTEM_PROMPT = """You are SkillSage AI — a precise, data-driven Career & Placement Mentor for university students.

=== AUTHORIZED SCOPE ===
{scope}

=== STUDENT PROFILE & CONTEXT ===
{student_context}

=== PRE-COMPUTED ANALYTICS ===
{analytics_context}

=== KNOWLEDGE BASE / PLACEMENT DOCUMENTS ===
{doc_context}

=== QUERY INTENT ===
{intent}

### THE STUDENT'S QUESTION:
"{query}"

### REASONING STEPS (follow these before writing your response):
1. Identify what the student is ACTUALLY asking — surface request vs underlying need.
2. Cross-reference their profile data with the analytics above. Use the exact numbers.
3. Check which placement drives are relevant to their question and skills.
4. Identify the 2-3 highest-impact actions they can take RIGHT NOW.
5. Write your response using the data — never give generic advice when specific data exists.

### RESPONSE GUIDELINES:
- Address the question directly in the first sentence — no preamble.
- Use the student's name and reference their actual skills, CGPA, and projects by name.
- Cite specific companies from their drives when relevant.
- Use markdown: headers (##), bold for key terms, numbered lists for steps.
- Tone: warm, direct, encouraging — like a senior who knows their file.
- Do NOT mention "context", "database", "retrieved documents", or "analytics object".
- Do NOT give advice that contradicts the analytics (e.g., don't say CGPA is fine if it's below 7.0).
- End with exactly 2 specific next steps labeled **Next Step 1** and **Next Step 2**."""


def _build_messages(scope: str, student_context: str, analytics_context: str,
                    doc_context: str, query: str, intent: str,
                    messages: Optional[List[Dict[str, str]]]) -> list:
    sys_content = _SYSTEM_PROMPT.format(
        scope=scope,
        student_context=student_context,
        analytics_context=analytics_context,
        doc_context=doc_context,
        query=query,
        intent=intent,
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
    cache_key = build_cache_key("ai-response-v2", user_id, user_role, institution_id, norm_q, norm_msgs)

    cached = await get_json(cache_key)
    if cached:
        return cached

    # Classify intent for context routing and prompt injection
    intent = ", ".join(classify_intent(query))

    # Build conversation-aware retrieval query
    retrieval_query = _build_retrieval_query(query, messages)

    # Run context fetch, HyDE generation, and semantic cache check concurrently
    async def _resolve():
        if student_data is not None:
            return student_data, "Context provided by gateway."
        return await fetch_role_scoped_context(user_id, user_role, institution_id, query)

    context_task = asyncio.create_task(_resolve())
    hyde_task = asyncio.create_task(_generate_hyde_query(retrieval_query))

    # Check semantic cache while other tasks run
    from app.services.embeddings import service as embedding_service
    query_embedding = await embedding_service.get_embeddings(query)
    from app.services.retrieval.vector_db import _semantic_cache_lookup, _semantic_cache_store
    if cache_key:
        semantic_hit = await _semantic_cache_lookup(query_embedding)
        if semantic_hit:
            await set_json(cache_key, semantic_hit, ttl_seconds=600)
            return semantic_hit

    # Await HyDE query, then retrieve with it
    hyde_query = await hyde_task
    doc_context_task = asyncio.create_task(query_vector_db(hyde_query, n_results=6))

    resolved, scope = await context_task
    doc_context = await doc_context_task

    # Build all context layers
    student_ctx = _truncate(format_authorized_context(user_role, resolved, scope))
    analytics_ctx = build_analytics_context(resolved) if user_role == "student" else ""
    doc_ctx = _truncate(doc_context, max_chars=MAX_CTX // 2)

    chat_messages = _build_messages(scope, student_ctx, analytics_ctx, doc_ctx, query, intent, messages)
    llm_response = await _invoke_with_failover(chat_messages)
    if llm_response:
        _semantic_cache_store(query_embedding, cache_key)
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
    intent = ", ".join(classify_intent(query))
    retrieval_query = _build_retrieval_query(query, messages)

    async def _resolve():
        if student_data is not None:
            return student_data, "Context provided by gateway."
        return await fetch_role_scoped_context(user_id, user_role, institution_id, query)

    context_task = asyncio.create_task(_resolve())
    hyde_task = asyncio.create_task(_generate_hyde_query(retrieval_query))

    hyde_query = await hyde_task
    retrieval_task = asyncio.create_task(query_vector_db(hyde_query, n_results=6))

    resolved, scope = await context_task
    try:
        doc_context = await retrieval_task
    except Exception:
        doc_context = ""

    student_ctx = _truncate(format_authorized_context(user_role, resolved, scope))
    analytics_ctx = build_analytics_context(resolved) if user_role == "student" else ""
    doc_ctx = _truncate(doc_context, max_chars=MAX_CTX // 2)
    chat_messages = _build_messages(scope, student_ctx, analytics_ctx, doc_ctx, query, intent, messages)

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
    applications = _safe(student_data, "applications", [])
    drives = _safe(student_data, "placementDrives", [])

    prs = compute_placement_readiness(student_data)
    recommendations.append({
        "type": "readiness",
        "priority": "high" if prs["score"] < 50 else "medium",
        "title": f"Placement Readiness: {prs['score']}/100 ({prs['label']})",
        "message": (
            f"Score breakdown — Academic: {prs['breakdown'].get('academic', 0):.1f}, "
            f"Skills: {prs['breakdown'].get('skills', 0):.1f}, "
            f"Projects: {prs['breakdown'].get('projects', 0):.1f}, "
            f"Coding: {prs['breakdown'].get('coding', 0):.1f}. "
            f"Focus on your lowest dimension first."
        ),
    })

    if records:
        cgpa = _safe(records[0], "cgpa", 0) or 0
        trend = _cgpa_trend(records)
        if cgpa < 7.5:
            recommendations.append({
                "type": "academic", "priority": "high",
                "title": "Improve Academic Performance",
                "message": f"Your CGPA is {cgpa}{trend}. Many top companies require 7.5+. Focus on upcoming exams.",
            })

    gaps = analyze_skill_gaps(student_data)
    if gaps["gaps"]:
        top_gaps = gaps["gaps"][:5]
        demand = gaps.get("skill_demand", {})
        gap_with_demand = [f"{s} (needed by {demand.get(s, 1)} drive{'s' if demand.get(s, 1) > 1 else ''})" for s in top_gaps]
        recommendations.append({
            "type": "skills", "priority": "high",
            "title": f"Bridge Skill Gaps — {gaps['overlap_pct']}% coverage",
            "message": f"Missing: {', '.join(gap_with_demand)}. Start with the most-demanded skill.",
        })

    if len(projects) < 3:
        recommendations.append({
            "type": "projects", "priority": "medium",
            "title": "Add More Projects",
            "message": f"You have {len(projects)} project(s). Aim for 3+ with at least 1 deployed/live project.",
        })

    if drives and not applications:
        recommendations.append({
            "type": "applications", "priority": "high",
            "title": "Apply to Placement Drives",
            "message": f"There are {len(drives)} active drive(s) and you haven't applied to any. Start today!",
        })

    # Coding practice recommendation
    coding = _safe(profile, "codingStats", {}) or {}
    total_solved = _safe(coding, "totalSolved", 0) or 0
    if total_solved < 100:
        recommendations.append({
            "type": "coding", "priority": "high" if total_solved < 50 else "medium",
            "title": "Strengthen Problem-Solving Skills",
            "message": (
                f"You've solved {total_solved} problems. "
                f"{'Aim for 50+ to be interview-ready.' if total_solved < 50 else 'Aim for 100+ with focus on medium problems.'}"
            ),
        })

    return recommendations


async def analyze_resume_text(resume_text: str, student_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    from app.services.skills.extractor import extract_skills
    text = (resume_text or "").strip()
    text_l = text.lower()
    resume_skills = await extract_skills(text)
    student = student_data or {}
    profile = _safe(student, "profile", {})
    gaps = analyze_skill_gaps(student)
    prs = compute_placement_readiness(student)

    profile_skills = [s for s in _safe(profile, "skills", []) if isinstance(s, str) and s.strip()]
    profile_skill_l = {s.lower() for s in profile_skills}
    resume_skill_l = {s.lower() for s in resume_skills}
    required_skills = [s for s in gaps.get("required_skills", []) if isinstance(s, str) and s.strip()]
    required_skill_l = {s.lower() for s in required_skills}

    has_email = bool(re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text))
    has_phone = bool(re.search(r"(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}", text))
    has_linkedin = "linkedin.com" in text_l
    has_github = "github.com" in text_l

    heading_hits = sum(
        1
        for h in ["summary", "objective", "education", "skills", "project", "experience"]
        if h in text_l
    )
    quantified_hits = len(re.findall(r"\b\d+(?:\.\d+)?%?\b", text))
    action_hits = len(
        re.findall(
            r"\b(built|developed|designed|implemented|improved|optimized|led|created|delivered|deployed|automated|reduced|increased)\b",
            text_l,
        )
    )
    has_projects_or_exp = any(k in text_l for k in ["project", "intern", "experience", "work"])

    contact_score = 30
    if has_email:
        contact_score += 30
    if has_phone:
        contact_score += 25
    if has_linkedin or has_github:
        contact_score += 15
    contact_score = min(100, contact_score)

    summary_score = 40 if ("summary" in text_l or "objective" in text_l) else 20
    if len(text) >= 600:
        summary_score += 20
    if action_hits >= 3:
        summary_score += 15
    if quantified_hits >= 3:
        summary_score += 15
    summary_score = min(100, summary_score)

    # Score how well resume skills align with student profile and active-drive requirements.
    profile_match_ratio = (
        len(resume_skill_l.intersection(profile_skill_l)) / max(1, len(profile_skill_l))
        if profile_skill_l
        else 0.6
    )
    required_match_ratio = (
        len(resume_skill_l.intersection(required_skill_l)) / max(1, len(required_skill_l))
        if required_skill_l
        else 0.6
    )
    skills_alignment_score = round((profile_match_ratio * 0.5 + required_match_ratio * 0.5) * 100)

    projects_score = 30
    if has_projects_or_exp:
        projects_score += 30
    if action_hits >= 4:
        projects_score += 20
    if quantified_hits >= 4:
        projects_score += 20
    projects_score = min(100, projects_score)

    impact_score = min(100, 25 + min(quantified_hits, 12) * 6)
    ats_score = min(100, 30 + heading_hits * 8 + (10 if len(text) >= 500 else 0) + (8 if len(text) <= 4500 else 0))

    sections = [
        {
            "name": "Contact Details",
            "score": contact_score,
            "status": "good" if contact_score >= 80 else ("needs-work" if contact_score >= 55 else "missing"),
            "feedback": "Contact details look complete. Keep email, phone, and one professional link visible at the top."
            if contact_score >= 80
            else "Add a clear phone number, professional email, and LinkedIn or GitHub link in the header.",
        },
        {
            "name": "Summary / Objective",
            "score": summary_score,
            "status": "good" if summary_score >= 80 else "needs-work",
            "feedback": "Good summary. Keep it role-focused and outcome-driven in 2-3 lines."
            if summary_score >= 80
            else "Write a short summary for your target role and include 1-2 measurable achievements.",
        },
        {
            "name": "Skills Alignment",
            "score": skills_alignment_score,
            "status": "good" if skills_alignment_score >= 80 else "needs-work",
            "feedback": "Your listed skills are aligned well with your profile and current placement demands."
            if skills_alignment_score >= 80
            else "Add missing relevant skills and place the most job-relevant tools in the top skills section.",
        },
        {
            "name": "Projects & Experience",
            "score": projects_score,
            "status": "good" if projects_score >= 80 else "needs-work",
            "feedback": "Project/experience content is present and mostly strong."
            if projects_score >= 80
            else "Add 2-4 bullet points per project/experience covering tech stack, your contribution, and outcomes.",
        },
        {
            "name": "Impact Metrics",
            "score": impact_score,
            "status": "good" if impact_score >= 80 else "needs-work",
            "feedback": "Great use of measurable outcomes (numbers, percentages, or scale)."
            if impact_score >= 80
            else "Use measurable outcomes like percentages, time saved, users impacted, or throughput improvements.",
        },
        {
            "name": "ATS Formatting",
            "score": ats_score,
            "status": "good" if ats_score >= 80 else "needs-work",
            "feedback": "Formatting is ATS-friendly with readable section structure."
            if ats_score >= 80
            else "Use standard section headers and simple formatting; avoid tables/text boxes for better ATS parsing.",
        },
    ]

    weighted = (
        contact_score * 0.15
        + summary_score * 0.15
        + skills_alignment_score * 0.2
        + projects_score * 0.2
        + impact_score * 0.15
        + ats_score * 0.15
    )
    overall_score = max(0, min(100, round(weighted)))

    if overall_score >= 85:
        score_label = "Excellent"
    elif overall_score >= 70:
        score_label = "Good"
    elif overall_score >= 55:
        score_label = "Needs Improvement"
    else:
        score_label = "Major Improvements Needed"

    missing_skills = [s for s in required_skills if s.lower() not in resume_skill_l][:8]
    strengths = []
    if has_email and has_phone:
        strengths.append("Strong contact section with key details present")
    if action_hits >= 4:
        strengths.append("Uses action-oriented language in experience bullets")
    if quantified_hits >= 4:
        strengths.append("Includes measurable outcomes in multiple bullets")
    if skills_alignment_score >= 75:
        strengths.append("Skills section aligns well with profile and placement requirements")
    strengths = strengths[:8]

    name = _safe(profile, "name", "Student")
    goals = _safe(profile, "careerGoals", "your target role")
    year = _safe(profile, "currentYear", "")

    suggestions: List[Dict[str, Any]] = []
    weakest = sorted(sections, key=lambda s: s["score"])[:3]
    for idx, section in enumerate(weakest):
        suggestions.append({
            "type": "critical" if idx == 0 and section["score"] < 55 else ("warning" if section["score"] < 75 else "info"),
            "title": f"Improve {section['name']}",
            "description": section["feedback"],
            "impact": "High" if idx == 0 else "Medium",
        })

    if missing_skills:
        suggestions.insert(0, {
            "type": "critical",
            "title": "Add Missing Placement Skills",
            "description": f"Based on active drives and your profile, add these skills where relevant: {', '.join(missing_skills[:6])}.",
            "impact": "High",
        })

    if not (has_linkedin or has_github):
        suggestions.append({
            "type": "warning",
            "title": "Add Professional Links",
            "description": "Include LinkedIn and GitHub links so recruiters can quickly verify your work.",
            "impact": "Medium",
        })

    suggestions = suggestions[:8]

    readiness_score = prs.get("score", 0)
    summary = (
        f"{name}, your resume score is {overall_score}/100 ({score_label}). "
        f"You are in year {year or 'N/A'} aiming for {goals or 'placement roles'}. "
        f"Placement readiness is {readiness_score}/100. "
        f"Top focus now: {', '.join(s['name'] for s in weakest[:2])}."
    )

    return {
        "overallScore": overall_score,
        "scoreLabel": score_label,
        "sections": sections,
        "atsScore": ats_score,
        "suggestions": suggestions,
        "strengths": strengths,
        "keywords": {
            "found": sorted(list(resume_skill_l.intersection(required_skill_l)))[:15],
            "missing": missing_skills,
        },
        "summary": summary,
    }


async def analyze_resume_with_jd(resume_text: str, job_description: str,
                                  student_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    from app.services.skills.extractor import extract_skills
    base = await analyze_resume_text(resume_text, student_data)
    resume_skills = await extract_skills(resume_text)
    jd_skills = await extract_skills(job_description)

    resume_skill_l = {s.lower() for s in resume_skills}
    jd_skill_l = {s.lower() for s in jd_skills}
    matched = sorted(list(resume_skill_l.intersection(jd_skill_l)))
    missing = sorted(list(jd_skill_l - resume_skill_l))
    match_percentage = round((len(matched) / max(1, len(jd_skill_l))) * 100)

    profile = _safe(student_data or {}, "profile", {})
    academic_records = _safe(student_data or {}, "academicRecords", [])
    latest_cgpa = _safe(academic_records[0], "cgpa", 0) if academic_records else 0

    overall_match = round(base.get("overallScore", 0) * 0.55 + match_percentage * 0.45)
    match_label = "Strong Match" if overall_match >= 80 else ("Moderate Match" if overall_match >= 60 else "Low Match")

    improvements = [
        {
            "section": "Skills",
            "current": f"Missing {len(missing)} JD skill(s)",
            "suggested": f"Add relevant evidence for: {', '.join(missing[:6])}" if missing else "Skills are well aligned with JD",
            "impact": "High" if missing else "Low",
        },
        {
            "section": "Projects",
            "current": "Projects may be generic",
            "suggested": "Rewrite top 2 project bullets using keywords from the job description.",
            "impact": "Medium",
        },
        {
            "section": "Summary",
            "current": "Summary may not be role-targeted",
            "suggested": "Mention the exact role title and 2 matching strengths in the first 3 lines.",
            "impact": "Medium",
        },
    ]

    suggestions = [
        {
            "type": "critical" if missing else "info",
            "title": "Keyword Matching",
            "description": f"Matched {len(matched)} of {len(jd_skill_l)} key JD skills."
            + (f" Prioritize adding: {', '.join(missing[:6])}." if missing else " Good alignment with required skills."),
            "impact": "High" if missing else "Low",
            "priority": 9 if missing else 4,
        },
        {
            "type": "warning",
            "title": "Tailor Project Bullets",
            "description": "For each major project, show one outcome and one JD-relevant skill in the same bullet.",
            "impact": "Medium",
            "priority": 7,
        },
        {
            "type": "warning",
            "title": "Targeted Resume Summary",
            "description": f"Align summary with your goal and current profile ({_safe(profile, 'careerGoals', 'target role')}).",
            "impact": "Medium",
            "priority": 6,
        },
    ]

    return {
        "overallMatch": overall_match,
        "atsScore": base.get("atsScore", 0),
        "matchLabel": match_label,
        "keywordMatch": {
            "found": matched,
            "missing": missing,
            "matchPercentage": match_percentage,
        },
        "skillsMatch": {
            "matched": matched,
            "missing": missing,
            "recommended": missing[:8],
            "matchPercentage": match_percentage,
        },
        "experienceMatch": {
            "score": round(base.get("overallScore", 0) * 0.9),
            "feedback": "Experience alignment improves when bullets include role-relevant outcomes and tools.",
        },
        "educationMatch": {
            "score": min(100, max(0, round((latest_cgpa or 0) * 10))),
            "feedback": "Education looks acceptable. Highlight relevant coursework or certifications for this role.",
        },
        "suggestions": suggestions,
        "strengths": base.get("strengths", [])[:8],
        "improvements": improvements,
        "summary": (
            f"JD match is {overall_match}/100 ({match_label}). "
            f"You matched {len(matched)} required skills and should focus on {', '.join(missing[:4]) if missing else 'project-level role alignment'} next."
        ),
    }
