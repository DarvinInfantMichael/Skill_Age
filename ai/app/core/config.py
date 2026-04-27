"""
Application configuration loaded from environment variables.
"""
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))


class Settings:
    # LLM
    AZURE_OPENAI_API_KEY: str = os.getenv("AZURE_OPENAI_API_KEY", "")
    AZURE_OPENAI_ENDPOINT: str = os.getenv("AZURE_OPENAI_ENDPOINT", "")
    AZURE_OPENAI_API_VERSION: str = os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview")
    AZURE_OPENAI_DEPLOYMENT: str = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o")
    AZURE_OPENAI_EMBEDDING_DEPLOYMENT: str = os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT", "")
    AZURE_OPENAI_EMBEDDING_MODEL: str = os.getenv("AZURE_OPENAI_EMBEDDING_MODEL", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")

    # Embedding
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")

    # Cache
    REDIS_URL: str = os.getenv("REDIS_URL", "")
    REDIS_DISABLED: bool = os.getenv("REDIS_DISABLED", "0") == "1"
    CACHE_MAX_MEMORY_ENTRIES: int = int(os.getenv("CACHE_MAX_MEMORY_ENTRIES", "500"))

    # Database
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017/skillsage")
    MONGODB_DB_NAME: str = os.getenv("MONGODB_DB_NAME", "")

    # CORS – AI service only accepts requests from the Node.js backend, not the frontend directly
    CORS_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv("CORS_ORIGINS", "http://localhost:3005").split(",")
        if o.strip()
    ]

    # RAG tuning
    LLM_TIMEOUT_SECONDS: int = int(os.getenv("LLM_TIMEOUT_SECONDS", "30"))
    LLM_TEMPERATURE: float = float(os.getenv("LLM_TEMPERATURE", "0.7"))
    MAX_CONTEXT_CHARS: int = int(os.getenv("MAX_CONTEXT_CHARS", "8000"))
    RAG_MIN_RELEVANCE_SCORE: float = float(os.getenv("RAG_MIN_RELEVANCE_SCORE", "0.55"))
    RAG_CONTEXT_CHAR_BUDGET: int = int(os.getenv("RAG_CONTEXT_CHAR_BUDGET", "4000"))
    SEMANTIC_CACHE_THRESHOLD: float = float(os.getenv("SEMANTIC_CACHE_THRESHOLD", "0.92"))
    SEMANTIC_CACHE_SIZE: int = int(os.getenv("SEMANTIC_CACHE_SIZE", "50"))
    # HyDE: set to "0" to disable hypothetical document generation (saves ~8s on cold LLM)
    HYDE_ENABLED: bool = os.getenv("HYDE_ENABLED", "1") == "1"
    # MMR lambda: 1.0 = pure relevance, 0.0 = pure diversity
    MMR_LAMBDA: float = float(os.getenv("MMR_LAMBDA", "0.6"))
    # RRF constant (higher = less rank-sensitive)
    RRF_K: int = int(os.getenv("RRF_K", "60"))

    # Server
    PORT: int = int(os.getenv("PORT", "8000"))


settings = Settings()
