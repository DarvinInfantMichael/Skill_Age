import asyncio
import math
from datetime import datetime
from typing import Any, Dict, Optional, Tuple

from cache_service import build_cache_key, get_json, set_json
from mongo_service import get_database, to_object_id


def _db():
    return get_database()


def _user_collection():
    return _db().get_collection("users")


def _profile_collection():
    return _db().get_collection("studentprofiles")


def _record_collection():
    return _db().get_collection("academicrecords")


def _project_collection():
    return _db().get_collection("projects")


def _assignment_collection():
    return _db().get_collection("assignments")


def _course_collection():
    return _db().get_collection("courses")


def _placement_drive_collection():
    return _db().get_collection("placementdrives")


def _application_collection():
    return _db().get_collection("applications")


def _placement_collection():
    return _db().get_collection("placements")


def _experience_collection():
    return _db().get_collection("interviewexperiences")


def _recruiter_collection():
    return _db().get_collection("recruiterprofiles")


def _institution_collection():
    return _db().get_collection("institutions")


async def _run_sync(fn, *args, **kwargs):
    return await asyncio.to_thread(fn, *args, **kwargs)


def _normalize_skills(skills: list[dict[str, Any]]) -> list[str]:
    return [skill.get("name") for skill in skills if skill.get("name")]


def _compute_year(semester_value: Any) -> int:
    try:
        semester = int(semester_value or 1)
    except Exception:
        semester = 1
    return max(1, math.ceil(semester / 2))


def _fetch_student_profile_sync(user_id: str) -> Optional[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return None

    profile = _profile_collection().find_one({"student": user_oid}) or {}
    user = _user_collection().find_one({"_id": user_oid}) or {}
    institution = None
    institution_oid = user.get("institution")
    if institution_oid:
        institution = _institution_collection().find_one({"_id": institution_oid}) or {}

    if not user:
        return None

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
    }


def _fetch_academic_records_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    records = list(_record_collection().find({"student": user_oid}).sort("semester", -1))
    return [
        {
            "semester": record.get("semester"),
            "cgpa": record.get("cgpa"),
            "sgpa": record.get("sgpa"),
            "credits": sum((subject.get("credits") or 0) for subject in record.get("subjects", [])),
            "year": record.get("year"),
            "coursesCompleted": len(record.get("subjects", [])),
        }
        for record in records
    ]


def _fetch_skill_projects_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    projects = list(_project_collection().find({"student": user_oid}).sort("createdAt", -1))
    return [
        {
            "title": project.get("title"),
            "description": project.get("description"),
            "technologies": project.get("technologies", []),
            "status": project.get("status"),
            "githubUrl": project.get("githubUrl"),
            "liveUrl": project.get("liveUrl"),
            "category": project.get("category"),
            "skills": project.get("technologies", []),
            "duration": project.get("duration"),
            "achievements": project.get("achievements"),
        }
        for project in projects
    ]


def _fetch_courses_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    profile = _profile_collection().find_one({"student": user_oid}) or {}
    user = _user_collection().find_one({"_id": user_oid}) or {}
    student_department = user.get("department")
    raw_courses = list(_course_collection().find({"department": student_department, "status": {"$ne": "archived"}}))
    faculty_ids = [course.get("faculty") for course in raw_courses if course.get("faculty")]
    faculty_map = {
        user_doc["_id"]: user_doc
        for user_doc in _user_collection().find({"_id": {"$in": faculty_ids}})
    } if faculty_ids else {}

    try:
        current_semester = int(profile.get("currentSemester") or user.get("semester") or 0)
    except Exception:
        current_semester = 0

    courses = []
    for course in raw_courses:
        try:
            course_semester = int(course.get("semester") or 0)
        except Exception:
            course_semester = 0
        if current_semester and course_semester and course_semester > current_semester:
            continue
        faculty = faculty_map.get(course.get("faculty"))
        courses.append(
            {
                "name": course.get("name"),
                "code": course.get("code"),
                "credits": course.get("credits"),
                "semester": course.get("semester"),
                "instructor": f"{faculty.get('firstName', '')} {faculty.get('lastName', '')}".strip() if faculty else "",
                "description": course.get("description"),
                "syllabus": course.get("syllabus"),
            }
        )
    return courses


def _fetch_assignments_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    user = _user_collection().find_one({"_id": user_oid}) or {}
    department = user.get("department")
    course_docs = list(_course_collection().find({"department": department}))
    course_ids = [course["_id"] for course in course_docs]
    course_map = {course["_id"]: course for course in course_docs}
    assignments = list(_assignment_collection().find({"course": {"$in": course_ids}}).sort("dueDate", 1)) if course_ids else []
    return [
        {
            "title": assignment.get("title"),
            "description": assignment.get("description"),
            "course": course_map.get(assignment.get("course"), {}).get("name"),
            "courseCode": course_map.get(assignment.get("course"), {}).get("code"),
            "dueDate": assignment.get("dueDate"),
            "maxScore": assignment.get("totalMarks"),
            "status": assignment.get("status"),
            "type": assignment.get("type", "assignment"),
        }
        for assignment in assignments
    ]


def _fetch_placement_drives_sync(institution_id: Optional[str] = None) -> list[Dict[str, Any]]:
    query: Dict[str, Any] = {"status": "Active", "applicationDeadline": {"$gte": datetime.utcnow()}}
    institution_oid = to_object_id(institution_id)
    if institution_oid:
        query["institution"] = institution_oid
    drives = list(_placement_drive_collection().find(query).sort("applicationDeadline", 1).limit(10))
    return [
        {
            "company": drive.get("companyName"),
            "industry": drive.get("industry"),
            "position": drive.get("jobTitle"),
            "jobDescription": drive.get("jobDescription"),
            "eligibilityCriteria": drive.get("eligibilityCriteria"),
            "ctc": (drive.get("salary") or {}).get("max") or (drive.get("salary") or {}).get("min") or 0,
            "applicationDeadline": drive.get("applicationDeadline"),
            "interviewDate": drive.get("driveDate"),
            "requiredSkills": (drive.get("eligibilityCriteria") or {}).get("skills", []),
            "preferredSkills": drive.get("benefits", []),
        }
        for drive in drives
    ]


def _fetch_applications_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    applications = list(_application_collection().find({"student": user_oid}).sort("appliedAt", -1))
    drive_ids = [app.get("placementDrive") for app in applications if app.get("placementDrive")]
    drive_map = {
        drive["_id"]: drive
        for drive in _placement_drive_collection().find({"_id": {"$in": drive_ids}})
    } if drive_ids else {}
    return [
        {
            "company": drive_map.get(app.get("placementDrive"), {}).get("companyName"),
            "position": drive_map.get(app.get("placementDrive"), {}).get("jobTitle"),
            "status": app.get("status"),
            "appliedAt": app.get("appliedAt"),
            "interviewStage": len(app.get("rounds", [])),
        }
        for app in applications
    ]


def _fetch_placements_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    placements = list(_placement_collection().find({"student": user_oid}))
    return [
        {
            "company": placement.get("company"),
            "industry": "",
            "position": placement.get("role"),
            "ctc": placement.get("salary"),
            "joiningDate": placement.get("driveDate"),
            "status": placement.get("status"),
            "offerType": placement.get("type"),
        }
        for placement in placements
    ]


def _fetch_experiences_sync(user_id: str) -> list[Dict[str, Any]]:
    user_oid = to_object_id(user_id)
    if not user_oid:
        return []
    experiences = list(_experience_collection().find({"student": user_oid}))
    return [
        {
            "company": experience.get("companyName"),
            "position": experience.get("jobRole"),
            "rounds": experience.get("rounds", []),
            "difficulty": experience.get("overallDifficulty"),
            "outcome": experience.get("overallExperience"),
            "tips": "; ".join(
                round_doc.get("tips")
                for round_doc in experience.get("rounds", [])
                if round_doc.get("tips")
            ),
        }
        for experience in experiences
    ]


async def retrieve_student_context(user_id: str, institution_id: Optional[str] = None) -> Dict[str, Any]:
    cache_key = build_cache_key("student-context", user_id, institution_id)
    cached = await get_json(cache_key)
    if cached:
        print(f"[Context] Cache HIT – student profile served from cache for user {user_id[:8]}…")
        return cached

    print(f"[Context] Cache MISS – fetching student profile from MongoDB for user {user_id[:8]}…")

    profile, academic_records, skill_projects, assignments, placement_drives, courses, placements, applications, experiences = await asyncio.gather(
        _run_sync(_fetch_student_profile_sync, user_id),
        _run_sync(_fetch_academic_records_sync, user_id),
        _run_sync(_fetch_skill_projects_sync, user_id),
        _run_sync(_fetch_assignments_sync, user_id),
        _run_sync(_fetch_placement_drives_sync, institution_id),
        _run_sync(_fetch_courses_sync, user_id),
        _run_sync(_fetch_placements_sync, user_id),
        _run_sync(_fetch_applications_sync, user_id),
        _run_sync(_fetch_experiences_sync, user_id),
    )

    context = {
        "profile": profile,
        "academicRecords": academic_records,
        "skillProjects": skill_projects,
        "assignments": assignments,
        "placementDrives": placement_drives,
        "courses": courses,
        "placements": placements,
        "applications": applications,
        "experiences": experiences,
    }
    await set_json(cache_key, context, ttl_seconds=120)
    return context


def _restricted_student_query(query: str) -> bool:
    lowered = (query or "").lower()
    return any(
        token in lowered
        for token in ["faculty", "recruiter", "recruiters", "other student", "other students"]
    )


def _stringify_user(user_doc: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": str(user_doc.get("_id")),
        "name": f"{user_doc.get('firstName', '')} {user_doc.get('lastName', '')}".strip(),
        "email": user_doc.get("email"),
        "department": user_doc.get("department"),
        "semester": user_doc.get("semester"),
        "status": user_doc.get("status"),
    }


async def fetch_role_scoped_context(
    user_id: str,
    user_role: str,
    institution_id: Optional[str] = None,
    query: str = "",
) -> Tuple[Optional[Dict[str, Any]], str]:
    if user_role == "student":
        context = await retrieve_student_context(user_id, institution_id)
        if _restricted_student_query(query):
            context = {
                "profile": context.get("profile"),
                "academicRecords": context.get("academicRecords"),
                "skillProjects": context.get("skillProjects"),
                "assignments": context.get("assignments"),
                "courses": context.get("courses"),
            }
        return context, "Only the current student's own academics, skills/projects, placements, applications, and courses."

    if user_role == "faculty":
        faculty_oid = to_object_id(user_id)
        courses = await _run_sync(lambda: list(_course_collection().find({"faculty": faculty_oid}).sort("createdAt", -1)))
        course_ids = [course["_id"] for course in courses]
        assignments = await _run_sync(lambda: list(_assignment_collection().find({"faculty": faculty_oid, "course": {"$in": course_ids}}).sort("dueDate", 1))) if course_ids else []
        student_ids = []
        for course in courses:
            student_ids.extend(course.get("students", []))
        unique_student_ids = list({student_id for student_id in student_ids})
        students = await _run_sync(lambda: list(_user_collection().find({"_id": {"$in": unique_student_ids}}))) if unique_student_ids else []
        return {
            "courses": [
                {
                    "code": course.get("code"),
                    "name": course.get("name"),
                    "department": course.get("department"),
                    "semester": course.get("semester"),
                    "studentsCount": len(course.get("students", [])),
                    "status": course.get("status"),
                }
                for course in courses
            ],
            "assignments": [
                {
                    "title": assignment.get("title"),
                    "dueDate": assignment.get("dueDate"),
                    "status": assignment.get("status"),
                    "submissionsCount": len(assignment.get("submissions", [])),
                }
                for assignment in assignments
            ],
            "students": [_stringify_user(student) for student in students],
        }, "Only the faculty user's own courses, assignments, and enrolled students."

    if user_role == "placement_officer":
        institution_oid = to_object_id(institution_id)
        students = await _run_sync(lambda: list(_user_collection().find({"institution": institution_oid, "role": "student"}))) if institution_oid else []
        drives = await _run_sync(lambda: list(_placement_drive_collection().find({"institution": institution_oid}).sort("createdAt", -1).limit(40))) if institution_oid else []
        drive_ids = [drive["_id"] for drive in drives]
        applications = await _run_sync(lambda: list(_application_collection().find({"placementDrive": {"$in": drive_ids}}).sort("createdAt", -1).limit(120))) if drive_ids else []
        student_map = {student["_id"]: student for student in students}
        drive_map = {drive["_id"]: drive for drive in drives}
        status_counts: Dict[str, int] = {}
        for application in applications:
            status = application.get("status")
            status_counts[status] = status_counts.get(status, 0) + 1
        return {
            "students": [_stringify_user(student) for student in students],
            "drives": [
                {
                    "companyName": drive.get("companyName"),
                    "jobTitle": drive.get("jobTitle"),
                    "status": drive.get("status"),
                    "applicationDeadline": drive.get("applicationDeadline"),
                    "totalApplications": (drive.get("stats") or {}).get("totalApplications", 0),
                    "selected": (drive.get("stats") or {}).get("selected", 0),
                }
                for drive in drives
            ],
            "recentApplications": [
                {
                    "student": _stringify_user(student_map.get(application.get("student"), {})).get("name", "Unknown"),
                    "studentEmail": student_map.get(application.get("student"), {}).get("email"),
                    "company": drive_map.get(application.get("placementDrive"), {}).get("companyName"),
                    "role": drive_map.get(application.get("placementDrive"), {}).get("jobTitle"),
                    "status": application.get("status"),
                }
                for application in applications[:40]
            ],
            "applicationStatusCounts": status_counts,
        }, "Only data for the placement officer's institution."

    if user_role == "recruiter":
        recruiter_oid = to_object_id(user_id)
        profile = await _run_sync(lambda: _recruiter_collection().find_one({"user": recruiter_oid}))
        jobs = await _run_sync(lambda: list(_placement_drive_collection().find({"recruiter": recruiter_oid}).sort("createdAt", -1).limit(40)))
        job_ids = [job["_id"] for job in jobs]
        applications = await _run_sync(lambda: list(_application_collection().find({"placementDrive": {"$in": job_ids}}).sort("createdAt", -1).limit(120))) if job_ids else []
        applicant_ids = [application.get("student") for application in applications if application.get("student")]
        applicants = await _run_sync(lambda: list(_user_collection().find({"_id": {"$in": applicant_ids}}))) if applicant_ids else []
        applicant_map = {applicant["_id"]: applicant for applicant in applicants}
        job_map = {job["_id"]: job for job in jobs}
        return {
            "recruiterProfile": {
                "companyName": profile.get("companyName"),
                "industry": profile.get("industry"),
                "location": profile.get("location"),
                "contactEmail": profile.get("contactEmail"),
            } if profile else None,
            "jobs": [
                {
                    "companyName": job.get("companyName"),
                    "jobTitle": job.get("jobTitle"),
                    "status": job.get("status"),
                    "applicationDeadline": job.get("applicationDeadline"),
                    "totalApplications": (job.get("stats") or {}).get("totalApplications", 0),
                }
                for job in jobs
            ],
            "recentApplicants": [
                {
                    "applicant": _stringify_user(applicant_map.get(application.get("student"), {})).get("name", "Unknown"),
                    "applicantEmail": applicant_map.get(application.get("student"), {}).get("email"),
                    "department": applicant_map.get(application.get("student"), {}).get("department"),
                    "company": job_map.get(application.get("placementDrive"), {}).get("companyName"),
                    "role": job_map.get(application.get("placementDrive"), {}).get("jobTitle"),
                    "status": application.get("status"),
                }
                for application in applications[:40]
            ],
        }, "Only the recruiter user's own profile, jobs, and applicants."

    return None, "No approved assistant scope for this role."