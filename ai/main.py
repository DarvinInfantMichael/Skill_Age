from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import os
from dotenv import load_dotenv

# Import components
from rag_pipeline import generate_guidance, generate_recommendations
from skill_extractor import extract_skills
from job_matcher import match_jobs
...
@app.post("/recommendations")
async def get_recommendations(request: GuidanceRequest):
    try:
        recommendations = await generate_recommendations(request.user_id, request.student_data)
        return {"success": True, "recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
from embedding_service import get_embeddings
from vector_db import query_vector_db

load_dotenv()

app = FastAPI(title="SkillSage AI Service")

class GuidanceRequest(BaseModel):
    user_id: str
    query: str
    student_data: Optional[Dict[str, Any]] = None

class SkillExtractionRequest(BaseModel):
    text: str

class JobMatchRequest(BaseModel):
    skills: List[str]
    job_description: str

@app.get("/")
async def root():
    return {"message": "SkillSage AI Service is running"}

@app.post("/placement-guidance")
async def placement_guidance(request: GuidanceRequest):
    try:
        result = await generate_guidance(request.user_id, request.query, request.student_data)
        return {"success": True, "guidance": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/extract-skills")
async def skill_extraction(request: SkillExtractionRequest):
    try:
        skills = await extract_skills(request.text)
        return {"success": True, "skills": skills}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/match-jobs")
async def job_matching(request: JobMatchRequest):
    try:
        match_score = await match_jobs(request.skills, request.job_description)
        return {"success": True, "match_score": match_score}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
