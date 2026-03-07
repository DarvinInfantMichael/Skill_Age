import os
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
from langchain.prompts import ChatPromptTemplate
from typing import List, Optional, Dict, Any
from dotenv import load_dotenv

load_dotenv()

# Placeholder for RAG logic
async def generate_guidance(user_id: str, query: str, student_data: Optional[Dict[str, Any]] = None):
    """
    Generate personalized placement guidance based on user query and student context.
    """
    # 1. Format metadata/context from student_data
    context = ""
    if student_data:
        context = format_student_context(student_data)
    
    # 2. Retrieve additional context from Vector DB (if needed)
    # This could be matching job postings, interview questions, or relevant materials
    # additional_context = await retrieve_relevant_docs(query)
    
    # 3. Formulate prompt for LLM
    prompt = ChatPromptTemplate.from_template("""
    You are an AI Placement Advisor for SkillSage.
    Based on the following student data:
    {context}
    
    The student's query is: {query}
    
    Provide helpful, actionable, and personalized guidance for their placement readiness.
    Reference their specific skills, CGPA, projects, and pending tasks where relevant.
    """)
    
    # 4. Generate response using LLM
    # if not os.getenv("OPENAI_API_KEY"):
    #     return "Error: OpenAI API Key not configured in Python service."
    
    # model = ChatOpenAI(model_name="gpt-4o", temperature=0.7)
    # chain = prompt | model
    # response = await chain.ainvoke({"context": context, "query": query})
    # return response.content

    # Placeholder result if no API key is set
    return f"This is a placeholder guidance response for student {user_id} regarding '{query}'. The RAG pipeline will be fully implemented when AI keys are provided."

def format_student_context(student_data: Dict[str, Any]) -> str:
    """
    Converts student data into a human-readable context string for the LLM.
    Similar to backend/src/services/ragService.js:generateContextString
    """
    context_parts = []
    
    # Profile information
    profile = student_data.get("profile", {})
    if profile:
        context_parts.append(f"## Student Profile\nName: {profile.get('name')}\nDepartment: {profile.get('department')}\nYear/Sem: {profile.get('currentYear')}/{profile.get('currentSemester')}\nSkills: {', '.join(profile.get('skills', []))}")
        
    # Projects
    projects = student_data.get("skillProjects", [])
    if projects:
        project_list = "\n".join([f"- {p.get('title')}: {p.get('description')}" for p in projects[:5]])
        context_parts.append(f"## Projects\n{project_list}")
        
    # Academic records
    academic_records = student_data.get("academicRecords", [])
    if academic_records:
        latest = academic_records[0]
        context_parts.append(f"## Academics\nCGPA: {latest.get('cgpa')}")
        
    # Active placement drives
    drives = student_data.get("placementDrives", [])
    if drives:
        drive_list = "\n".join([f"- {d.get('company')} ({d.get('position')}) - Deadline: {d.get('applicationDeadline')}" for d in drives[:5]])
        context_parts.append(f"## Active Placement Drives\n{drive_list}")
        
    return "\n\n".join(context_parts)

async def generate_recommendations(user_id: str, student_data: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
    """
    Generate actionable recommendations based on student status.
    Ported logic from backend/src/services/ragService.js:generateRecommendations
    """
    recommendations = []
    if not student_data:
        return []
        
    # Example logic matching the Node implementation
    profile = student_data.get("profile", {})
    records = student_data.get("academicRecords", [])
    projects = student_data.get("skillProjects", [])
    
    # 1. Academic
    if records:
        latest_cgpa = records[0].get("cgpa", 0)
        if latest_cgpa < 7.0:
            recommendations.append({
                "type": "academic",
                "priority": "high",
                "title": "Boost Academic Standing",
                "message": "Focus on upcoming exams. Your current CGPA is below the typical cutoff for top-tier companies."
            })
            
    # 2. Projects
    if len(projects) < 3:
        recommendations.append({
            "type": "project",
            "priority": "medium",
            "title": "Project Portfolio",
            "message": "Consider adding 1-2 more specialized projects to showcase technical depth."
        })
        
    # In production, this would use LLM to analyze gaps more deeply
    return recommendations
