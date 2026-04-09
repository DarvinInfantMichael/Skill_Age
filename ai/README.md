# SkillSage AI - AI Service

The AI Service is a Python-based backend powered by **FastAPI** that provides the intelligence for SkillSage AI. It implements a **RAG (Retrieval-Augmented Generation)** pipeline to provide personalized academic and career guidance.

## 🚀 Overview

The service handles:

- **Vector Database Management**: Uses MongoDB for document storage and Atlas Vector Search for retrieval.
- **Embedding**: Uses **Azure OpenAI embeddings** when configured, with `sentence-transformers` as a local fallback.
- **LLM Integration**: Primary support for **Azure OpenAI** with a fallback to **Groq**.
- **Caching**: Uses Redis when configured, with in-memory fallback for embeddings, retrieval results, and frequent AI responses.
- **Skill Extraction**: Extracts skills from student profiles and resumes.
- **Job Matching**: Matches student profiles with potential job opportunities based on skill analysis.

## 🛠️ Architecture

- `main.py`: Entry point for the FastAPI server.
- `rag_pipeline.py`: Core logic for the RAG process, including document retrieval and response generation.
- `vector_db.py`: MongoDB-backed vector retrieval and document indexing.
- `embedding_service.py`: Handles Azure OpenAI embeddings with a local fallback.
- `student_context_service.py`: Retrieves role-scoped MongoDB context directly inside the AI service.
- `cache_service.py`: Shared Redis/in-memory cache layer for embeddings, retrieval, and responses.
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
   AZURE_OPENAI_DEPLOYMENT=your_chat_deployment
   AZURE_OPENAI_API_VERSION=2024-02-01
   AZURE_OPENAI_EMBEDDING_DEPLOYMENT=text-embedding-3-small
   REDIS_URL=redis://localhost:6379/0
   GROQ_API_KEY=your_groq_key
   ```

   `AZURE_OPENAI_EMBEDDING_DEPLOYMENT` should be the Azure deployment name for your `text-embedding-3-small` model. If you name the deployment exactly `text-embedding-3-small`, `AZURE_OPENAI_EMBEDDING_MODEL` also works. If neither is set, the service falls back to the local `EMBEDDING_MODEL` value.
   `REDIS_URL` is optional but recommended. If it is not set, the service falls back to an in-memory cache for the current process only.

## 🏃 Running the Service

Start the FastAPI server:

```bash
python main.py
```

_The service will start on `http://localhost:8000`_

## 🚂 Deploying to Railway

### One-time setup

1. Install the [Railway CLI](https://docs.railway.app/develop/cli): `npm i -g @railway/cli`
2. Log in: `railway login`

### Deploy (monorepo – run from the repo root)

```bash
railway init          # creates a new project (first time only)
railway up --service skillsage-ai --source ai/
```

Or link to an existing project first:

```bash
railway link          # select your project
railway up --service skillsage-ai --source ai/
```

### Environment variables

Set these in the Railway dashboard under **Variables** for the service:

| Variable                            | Required | Notes                                                                     |
| ----------------------------------- | -------- | ------------------------------------------------------------------------- |
| `AZURE_OPENAI_API_KEY`              | ✅       |                                                                           |
| `AZURE_OPENAI_ENDPOINT`             | ✅       |                                                                           |
| `AZURE_OPENAI_DEPLOYMENT`           | ✅       | e.g. `gpt-4o`                                                             |
| `AZURE_OPENAI_API_VERSION`          | ✅       | e.g. `2024-02-15-preview`                                                 |
| `AZURE_OPENAI_EMBEDDING_DEPLOYMENT` | ✅       | e.g. `text-embedding-3-small`                                             |
| `AZURE_OPENAI_EMBEDDING_MODEL`      | ✅       | e.g. `text-embedding-3-small`                                             |
| `EMBEDDING_MODEL`                   | ✅       | `all-MiniLM-L6-v2`                                                        |
| `MONGODB_URI`                       | ✅       |                                                                           |
| `MONGODB_DB_NAME`                   | ✅       | `skillsage`                                                               |
| `CORS_ORIGINS`                      | ✅       | Your Node.js backend URL, e.g. `https://skillsage-backend.up.railway.app` |
| `GROQ_API_KEY`                      | optional | fallback LLM                                                              |
| `REDIS_URL`                         | optional | Railway Redis add-on variable                                             |
| `REDIS_DISABLED`                    | optional | Set `1` to disable Redis entirely                                         |

> Railway injects `PORT` automatically — the start command already uses it.

### Railway project structure tip

In the Railway dashboard, set the **Root Directory** of the service to `ai` so Railway only watches that folder for changes.

---

## 🧪 API Endpoints

- `GET /`: Health check.
- `POST /placement-guidance`: Main RAG-enabled guidance endpoint.
- `POST /recommendations`: Personalized recommendations.
- `POST /analyze-resume-jd`: Resume versus job-description analysis.
- `POST /extract-skills`: Extract skills from a given text.
- `POST /match-jobs`: Match a student profile to career paths.
