"""
Job-skill match scoring.
"""
from typing import List

from app.services.skills.extractor import extract_skills


async def match_jobs(skills: List[str], job_description: str) -> float:
    """
    Calculate a match score (0.0–1.0) between student skills and a job description.
    """
    jd_skills = await extract_skills(job_description)
    if not jd_skills:
        return 0.5  # default when no skills found in JD
    overlap = set(skills).intersection(set(jd_skills))
    return round(len(overlap) / len(jd_skills), 2)
