"""
Role-scoped student context fetcher.
Retrieves and assembles student data from MongoDB for use in the RAG pipeline.
"""
import asyncio
import math
from datetime import datetime
from typing import Any, Dict, Optional, Tuple

from app.core.cache import build_cache_key, get_json, set_json
from app.core.db import get_database, to_object_id


def _db():
    return get_database()


# ── Collection accessors ─────────────────────────────────────────

def _col(name: str):
    return _db().get_collection(name)


async def _run(fn, *args, **kwargs):
    return await asyncio.to_thread(fn, *args, **kwargs)


# ── Helpers ──────────────────────────────────────────────────────

def _normalize_skills(skills: list[dict[str, Any]]) -> list[str]:
    return [s.get("name") for s in skills if s.get("name")]


def _compute_year(semester_value: Any) -> int:
    try:
        semester = int(semester_value or 1)
    except Exception:
        semester = 1
    return max(1, math.ceil(semester / 2))


def _stringify_user(user: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": str(user.get("_id")),
        "name": f"{user.get('firstName', '')} {user.get('lastName', '')}".strip(),
        "email": user.get("email"),
        "department": user.get("department"),
        "semester": user.get("semester"),
        "status": user.get("status"),
    }


# ── Sync fetchers (run in thread pool) ───────────────────────────

def _fetch_profile(user_id: str) -> Optional[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return None
    profile = _col("studentprofiles").find_one({"student": user_oid}) or {}
    user = _col("users").find_one({"_id": user_oid}) or {}
    if not user:
        return None
    institution = None
    if inst_oid := user.get("institution"):
        institution = _col("institutions").find_one({"_id": inst_oid}) or {}
    return {
        "name": f"{user.get('firstName', '')} {user.get('lastName', '')}".strip(),
        "email": user.get("email"),
        "phone": user.get("phone") or profile.get("phoneNumber"),
        "department": user.get("department", ""),
        "departmentCode": "",
        "institution": institution.get("name") if institution else None,
        "institutionType": institution.get("type") if institution else None,
        "currentYear": _compute_year(profile.get("currentSemester") or user.get("semester")),
        "currentSemester": profile.get("currentSemester") or user.get("semester"),
        "enrollmentYear": profile.get("enrollmentYear"),
        "graduationYear": profile.get("graduationYear"),
        "skills": _normalize_skills(profile.get("skills", [])),
        "certifications": profile.get("certifications", []),
        "interests": profile.get("careerPreferences", {}).get("targetRoles", []),
        "careerGoals": profile.get("bio") or ", ".join(profile.get("careerPreferences", {}).get("targetRoles", [])),
        "linkedIn": profile.get("linkedinUrl"),
        "github": profile.get("githubUrl"),
        "portfolio": profile.get("portfolioUrl"),
        "leetcodeUsername": profile.get("leetcodeUsername"),
        "githubUsername": profile.get("githubUsername"),
        "codingStats": profile.get("codingStats", {}),
    }


def _fetch_academic_records(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    records = list(_col("academicrecords").find({"student": user_oid}).sort("semester", -1))
    return [
        {
            "semester": r.get("semester"),
            "cgpa": r.get("cgpa"),
            "sgpa": r.get("sgpa"),
            "credits": sum(s.get("credits") or 0 for s in r.get("subjects", [])),
            "year": r.get("year"),
            "coursesCompleted": len(r.get("subjects", [])),
        }
        for r in records
    ]


def _fetch_skill_projects(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    projects = list(_col("projects").find({"student": user_oid}).sort("createdAt", -1))
    return [
        {
            "title": p.get("title"),
            "description": p.get("description"),
            "technologies": p.get("technologies", []),
            "status": p.get("status"),
            "githubUrl": p.get("githubUrl"),
            "liveUrl": p.get("liveUrl"),
            "category": p.get("category"),
            "skills": p.get("technologies", []),
        }
        for p in projects
    ]


def _fetch_courses(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    profile = _col("studentprofiles").find_one({"student": user_oid}) or {}
    user = _col("users").find_one({"_id": user_oid}) or {}
    dept = user.get("department")
    raw_courses = list(_col("courses").find({"department": dept, "status": {"$ne": "archived"}}))
    faculty_ids = [c.get("faculty") for c in raw_courses if c.get("faculty")]
    faculty_map = {u["_id"]: u for u in _col("users").find({"_id": {"$in": faculty_ids}})} if faculty_ids else {}
    try:
        current_sem = int(profile.get("currentSemester") or user.get("semester") or 0)
    except Exception:
        current_sem = 0
    courses = []
    for c in raw_courses:
        try:
            c_sem = int(c.get("semester") or 0)
        except Exception:
            c_sem = 0
        if current_sem and c_sem and c_sem > current_sem:
            continue
        faculty = faculty_map.get(c.get("faculty"))
        courses.append({
            "name": c.get("name"),
            "code": c.get("code"),
            "credits": c.get("credits"),
            "semester": c.get("semester"),
            "instructor": f"{faculty.get('firstName', '')} {faculty.get('lastName', '')}".strip() if faculty else "",
            "description": c.get("description"),
        })
    return courses


def _fetch_placement_drives(institution_id: Optional[str] = None) -> list[Dict[str, Any]]:
    query: Dict[str, Any] = {"status": "Active", "applicationDeadline": {"$gte": datetime.utcnow()}}
    if inst_oid := to_object_id(institution_id):
        query["institution"] = inst_oid
    drives = list(_col("placementdrives").find(query).sort("applicationDeadline", 1).limit(10))
    return [
        {
            "company": d.get("companyName"),
            "position": d.get("jobTitle"),
            "jobDescription": d.get("jobDescription"),
            "eligibilityCriteria": d.get("eligibilityCriteria"),
            "ctc": (d.get("salary") or {}).get("max") or (d.get("salary") or {}).get("min") or 0,
            "applicationDeadline": d.get("applicationDeadline"),
            "requiredSkills": (d.get("eligibilityCriteria") or {}).get("skills", []),
        }
        for d in drives
    ]


def _fetch_applications(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    apps = list(_col("applications").find({"student": user_oid}).sort("appliedAt", -1))
    drive_ids = [a.get("placementDrive") for a in apps if a.get("placementDrive")]
    drive_map = {d["_id"]: d for d in _col("placementdrives").find({"_id": {"$in": drive_ids}})} if drive_ids else {}
    return [
        {
            "company": drive_map.get(a.get("placementDrive"), {}).get("companyName"),
            "position": drive_map.get(a.get("placementDrive"), {}).get("jobTitle"),
            "status": a.get("status"),
            "appliedAt": a.get("appliedAt"),
        }
        for a in apps
    ]


def _fetch_placements(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    return [
        {"company": p.get("company"), "position": p.get("role"), "ctc": p.get("salary"), "status": p.get("status")}
        for p in _col("placements").find({"student": user_oid})
    ]


def _fetch_experiences(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    return [
        {
            "company": e.get("companyName"),
            "position": e.get("jobRole"),
            "rounds": e.get("rounds", []),
            "difficulty": e.get("overallDifficulty"),
            "outcome": e.get("overallExperience"),
        }
        for e in _col("interviewexperiences").find({"student": user_oid})
    ]


# ── Public API ───────────────────────────────────────────────────

async def retrieve_student_context(user_id: str, institution_id: Optional[str] = None) -> Dict[str, Any]:
    key = build_cache_key("student-context", user_id, institution_id)
    cached = await get_json(key)
    if cached:
        return cached

    (profile, academic_records, skill_projects, placement_drives,
     courses, placements, applications, experiences) = await asyncio.gather(
        _run(_fetch_profile, user_id),
        _run(_fetch_academic_records, user_id),
        _run(_fetch_skill_projects, user_id),
        _run(_fetch_placement_drives, institution_id),
        _run(_fetch_courses, user_id),
        _run(_fetch_placements, user_id),
        _run(_fetch_applications, user_id),
        _run(_fetch_experiences, user_id),
    )

    context = {
        "profile": profile,
        "academicRecords": academic_records,
        "skillProjects": skill_projects,
        "placementDrives": placement_drives,
        "courses": courses,
        "placements": placements,
        "applications": applications,
        "experiences": experiences,
    }
    await set_json(key, context, ttl_seconds=120)
    return context


def _restricted_query(query: str) -> bool:
    lowered = (query or "").lower()
    return any(t in lowered for t in ["faculty", "recruiter", "other student", "other students"])


async def fetch_role_scoped_context(
    user_id: str,
    user_role: str,
    institution_id: Optional[str] = None,
    query: str = "",
) -> Tuple[Optional[Dict[str, Any]], str]:
    if user_role == "student":
        context = await retrieve_student_context(user_id, institution_id)
        if _restricted_query(query):
            context = {k: context.get(k) for k in ("profile", "academicRecords", "skillProjects", "courses")}
        return context, "Only the current student's own academics, skills/projects, placements, applications, and courses."

    if user_role == "faculty":
        faculty_oid = to_object_id(user_id)
        courses = await _run(lambda: list(_col("courses").find({"faculty": faculty_oid}).sort("createdAt", -1)))
        course_ids = [c["_id"] for c in courses]
        assignments = await _run(lambda: list(_col("assignments").find({"faculty": faculty_oid, "course": {"$in": course_ids}}).sort("dueDate", 1))) if course_ids else []
        student_ids = list({sid for c in courses for sid in c.get("students", [])})
        students = await _run(lambda: list(_col("users").find({"_id": {"$in": student_ids}}))) if student_ids else []
        return {
            "courses": [{"code": c.get("code"), "name": c.get("name"), "semester": c.get("semester"), "studentsCount": len(c.get("students", []))} for c in courses],
            "assignments": [{"title": a.get("title"), "dueDate": a.get("dueDate"), "status": a.get("status")} for a in assignments],
            "students": [_stringify_user(s) for s in students],
        }, "Only the faculty user's own courses, assignments, and enrolled students."

    if user_role == "placement_officer":
        inst_oid = to_object_id(institution_id)
        students = await _run(lambda: list(_col("users").find({"institution": inst_oid, "role": "student"}))) if inst_oid else []
        drives = await _run(lambda: list(_col("placementdrives").find({"institution": inst_oid}).sort("createdAt", -1).limit(40))) if inst_oid else []
        drive_ids = [d["_id"] for d in drives]
        applications = await _run(lambda: list(_col("applications").find({"placementDrive": {"$in": drive_ids}}).sort("createdAt", -1).limit(120))) if drive_ids else []
        status_counts: Dict[str, int] = {}
        for a in applications:
            s = a.get("status")
            status_counts[s] = status_counts.get(s, 0) + 1
        return {
            "students": [_stringify_user(s) for s in students],
            "drives": [{"companyName": d.get("companyName"), "jobTitle": d.get("jobTitle"), "status": d.get("status"), "applicationDeadline": d.get("applicationDeadline")} for d in drives],
            "applicationStatusCounts": status_counts,
        }, "Only data for the placement officer's institution."

    if user_role == "recruiter":
        recruiter_oid = to_object_id(user_id)
        profile = await _run(lambda: _col("recruiterprofiles").find_one({"user": recruiter_oid}))
        jobs = await _run(lambda: list(_col("placementdrives").find({"recruiter": recruiter_oid}).sort("createdAt", -1).limit(40)))
        job_ids = [j["_id"] for j in jobs]
        applications = await _run(lambda: list(_col("applications").find({"placementDrive": {"$in": job_ids}}).sort("createdAt", -1).limit(120))) if job_ids else []
        applicant_ids = [a.get("student") for a in applications if a.get("student")]
        applicants = await _run(lambda: list(_col("users").find({"_id": {"$in": applicant_ids}}))) if applicant_ids else []
        applicant_map = {a["_id"]: a for a in applicants}
        job_map = {j["_id"]: j for j in jobs}
        return {
            "recruiterProfile": {"companyName": profile.get("companyName"), "industry": profile.get("industry")} if profile else None,
            "jobs": [{"companyName": j.get("companyName"), "jobTitle": j.get("jobTitle"), "status": j.get("status")} for j in jobs],
            "recentApplicants": [
                {
                    "applicant": _stringify_user(applicant_map.get(a.get("student"), {})).get("name", "Unknown"),
                    "company": job_map.get(a.get("placementDrive"), {}).get("companyName"),
                    "role": job_map.get(a.get("placementDrive"), {}).get("jobTitle"),
                    "status": a.get("status"),
                }
                for a in applications[:40]
            ],
        }, "Only the recruiter user's own profile, jobs, and applicants."

    return None, "No approved assistant scope for this role."
