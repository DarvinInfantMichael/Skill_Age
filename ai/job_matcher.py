from typing import List, Dict
import numpy as np
from embedding_service import get_embeddings

async def match_jobs(skills: List[str], job_description: str) -> float:
    """
    Calculate a match score between student skills and a job description.
    """
    # 1. Could use simple overlap
    # 2. Could use semantic similarity between skill list and JD
    
    # Simple overlap score for now
    jd_skills = await extract_skills_from_jd(job_description)
    if not jd_skills:
        return 0.5 # Default score if no skills found in JD
        
    overlap = set(skills).intersection(set(jd_skills))
    score = len(overlap) / len(jd_skills) if jd_skills else 0
    
    return round(score, 2)

async def extract_skills_from_jd(jd: str) -> List[str]:
    # Reuse skill extractor here
    from skill_extractor import extract_skills
    return await extract_skills(jd)
