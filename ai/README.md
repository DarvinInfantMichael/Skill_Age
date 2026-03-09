# SkillSage AI - AI Service

The AI Service is a Python-based backend powered by **FastAPI** that provides the intelligence for SkillSage AI. It implements a **RAG (Retrieval-Augmented Generation)** pipeline to provide personalized academic and career guidance.

## 🚀 Overview

The service handles:
- **Vector Database Management**: Uses [ChromaDB](https://www.trychroma.com/) for local vector storage.
- **Embedding**: Generates embeddings using `sentence-transformers`.
- **LLM Integration**: Primary support for **Azure OpenAI** with a fallback to **Groq**.
- **Skill Extraction**: Extracts skills from student profiles and resumes.
- **Job Matching**: Matches student profiles with potential job opportunities based on skill analysis.

## 🛠️ Architecture

- `main.py`: Entry point for the FastAPI server.
- `rag_pipeline.py`: Core logic for the RAG process, including document retrieval and response generation.
- `vector_db.py`: Interface for ChromaDB management and document indexing.
- `embedding_service.py`: Handles text-to-vector embedding generation.
- `skill_extractor.py`: Specialized logic for identifying skills in text.
- `job_matcher.py`: Logic for comparing student profiles against job requirements.

## 📋 Setup & Installation

### Prerequisites
- Python 3.9+
- [uv](https://github.com/astral-sh/uv) (recommended for fast dependency management)

### Installation

1. **Navigate to the AI directory**:
   ```bash
   cd ai
   ```

2. **Create and activate a virtual environment**:
   ```bash
   uv venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   uv pip install -r requirements.txt
   ```

4. **Environment Variables**:
   Create a `.env` file based on `.env.example`:
   ```env
   AZURE_OPENAI_API_KEY=your_key
   AZURE_OPENAI_ENDPOINT=your_endpoint
   AZURE_OPENAI_DEPLOYMENT=your_deployment
   AZURE_OPENAI_API_VERSION=2024-02-01
   GROQ_API_KEY=your_groq_key
   ```

## 🏃 Running the Service

Start the FastAPI server:
```bash
python main.py
```
*The service will start on `http://localhost:8000`*

## 🧪 API Endpoints

- `GET /`: Health check.
- `POST /chat`: Main endpoint for the AI assistant (RAG-enabled).
- `POST /extract-skills`: Extract skills from a given text.
- `POST /match-jobs`: Match a student profile to career paths.
