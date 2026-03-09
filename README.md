# SkillSage AI

SkillSage AI is a personalized academic and career assistant for college students. It provides placement guidance, skill gap analysis, and resume intelligence using a powerful RAG (Retrieval-Augmented Generation) pipeline.

## 🏗️ Architecture

The project consists of three main components:
1. **Frontend**: React application (built with Vite)
2. **Backend**: Node.js / Express server for handling user data, authentication, and core API routing
3. **AI Service**: Python / FastAPI backend powering the RAG pipeline, LLMs, Vector DB, and Embedding models.

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js (v18+)
- Python 3.9+
- MongoDB instance (local or Atlas)

### 1. Set Up Environment Variables

You need to create a `.env` file in all three directories based on their respective `.env.example` configurations.

**`backend/.env`**
```env
PORT=3001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AI_SERVICE_URL=http://localhost:8000
```

**`frontend/.env`**
```env
VITE_API_BASE_URL=http://localhost:3001/api
```

**`ai/.env`**
```env
# Required (Primary AI)
AZURE_OPENAI_API_KEY=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_DEPLOYMENT=
AZURE_OPENAI_API_VERSION=

# Required (Fallback AI)
GROQ_API_KEY=your_groq_api_key


```

### 2. Start the Node.js Backend

Open a terminal and navigate to the project root:

```bash
cd backend
npm install
npm run dev
```
*The backend will start running on `http://localhost:3001`*

*(Note: If you encounter an `EADDRINUSE` error for port 3001, ensure you kill any existing node processes running on that port: `lsof -ti :3001 | xargs kill -9`)*

### 3. Start the Frontend

Open a new terminal and navigate to the project root:

```bash
cd frontend
npm install
npm run dev
```
*The frontend will start running on `http://localhost:5173` (or similar Vite port)*

### 4. Start the Python AI Service

Open a new terminal and navigate to the project root:

```bash
cd ai
# Create and activate a virtual environment incredibly fast with uv
uv venv
source .venv/bin/activate

# Install dependencies using uv
uv pip install fastapi uvicorn pydantic python-dotenv langchain langchain-community langchain-groq chromadb sentence-transformers langchain-openai

# Start the FastAPI server
python3 main.py
```
*The AI service will index the `@docs` folder into the vector database upon startup, and then run on `http://localhost:8000`*


---

## 💡 Troubleshooting

- **Backend Port Errors**: If the backend says `EADDRINUSE`, an older instance is likely running. Kill it using `kill -9 $(lsof -ti :3001)`.
- **AI Service Issues**: Ensure your `@docs` folder exists in the root directory, as the AI service pulls markdown files from there to build the localized ChromaDB vector store.
- **LLM API Errors**: The AI service gracefully falls back to Groq if Azure fails, and will fall back to rule-based responses if NO API keys reflect valid deployments. Verify your environment keys are pasted exactly as they appear in the provider dashoards.
