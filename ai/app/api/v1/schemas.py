"""
Shared request/response schemas for all v1 endpoints.
"""
from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class GuidanceRequest(BaseModel):
    user_id: str
    user_role: str = "student"
    institution_id: Optional[str] = None
    query: str = ""
    student_data: Optional[Dict[str, Any]] = None
    messages: Optional[List[Dict[str, str]]] = None


class SkillExtractionRequest(BaseModel):
    text: str


class JobMatchRequest(BaseModel):
    skills: List[str]
    job_description: str


class ResumeAnalysisRequest(BaseModel):
    user_id: Optional[str] = None
    user_role: str = "student"
    institution_id: Optional[str] = None
    resume_text: str
    student_data: Optional[Dict[str, Any]] = None


class ResumeJDAnalysisRequest(ResumeAnalysisRequest):
    job_description: str


class IngestDocumentRequest(BaseModel):
    text: str
    metadata: Dict[str, Any]
    doc_id: str
