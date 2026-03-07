from typing import List
import re

async def extract_skills(text: str) -> List[str]:
    """
    Extract skills from text (resumes, job descriptions, query).
    Can be enhanced with NER or LLM-based extraction.
    """
    # Simple keyword-based extraction (placeholder)
    # In production, use Spacy or an LLM for more robust extraction
    skill_keywords = [
        "python", "javascript", "react", "html", "css", "nodejs", "express", 
        "mongodb", "postgresql", "sql", "java", "c++", "c#", "aws", "docker", 
        "kubernetes", "machine learning", "data science", "nlp"
    ]
    
    extracted = []
    text_lower = text.lower()
    for skill in skill_keywords:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            extracted.append(skill)
            
    return extracted
