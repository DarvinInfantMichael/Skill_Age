# SkillSage AI

SkillSage AI is a comprehensive, AI-powered academic and career assistant designed for students and educational institutions. It provides features like placement guidance, skill gap analysis, and resume intelligence through a sophisticated Retrieval-Augmented Generation (RAG) pipeline.

## 🏗️ System Architecture

The project is organized into three core components, each with its own dedicated documentation:

1.  **[Frontend](file:///Users/joe/Documents/GitHub/skillsage-ai/frontend/README.md)**: A modern React application (Vite + Tailwind CSS) providing a premium dashboard experience.
2.  **[Backend](file:///Users/joe/Documents/GitHub/skillsage-ai/backend/README.md)**: A Node.js / Express server for authentication, user management, and AI request orchestration.
3.  **[AI Service](file:///Users/joe/Documents/GitHub/skillsage-ai/ai/README.md)**: A Python / FastAPI service powering the RAG pipeline, LLMs (Azure OpenAI/Groq), and Vector DB (ChromaDB).

---

## 🚀 Getting Started

To run the entire SkillSage AI platform locally, follow these steps:

### Prerequisites

- Node.js (v18+)
- Python 3.9+
- MongoDB instance (local or Atlas)

### 1. Environment Configuration

Each component requires its own `.env` file. You can find `.env.example` files in each directory:

- `backend/.env`
- `frontend/.env`
- `ai/.env`

> [!TIP]
> Ensure the `AI_SERVICE_URL` in the backend points to the AI service (default `http://localhost:8000`) and `VITE_API_BASE_URL` in the frontend points to the backend (default `http://localhost:3005/api`).

### 2. Startup Sequence

We recommend starting the services in the following order:

#### A. AI Service (Python)

```bash
cd ai
uv venv && source .venv/bin/activate
uv pip install -r requirements.txt
python main.py
```

#### B. Backend (Node.js)

```bash
cd backend
npm install
npm run dev
```

#### C. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

---

## 📂 Project Structure

```text
skillsage-ai/
├── ai/              # Python AI Service & RAG logic
├── backend/         # Node.js API & Authentication
├── frontend/        # React Web Application
├── @docs/           # Knowledge base (unused in startup)
└── README.md        # This master guide
```

## 💡 Troubleshooting

- **Port Conflicts**: Backend defaults to `3005`, Frontend to `5173`, and AI Service to `8000`.
- **LLM Fallback**: The AI service is configured to fallback to Groq if Azure OpenAI is unavailable.

---

**Built with ❤️ for the future of EdTech**
