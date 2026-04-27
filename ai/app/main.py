"""
SkillSage AI Service – FastAPI entry point.
"""
import asyncio
import time

import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.routes import router as v1_router
from app.core.config import settings

app = FastAPI(title="SkillSage AI Service", version="1.1.0")

# ── CORS ─────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request timing ───────────────────────────────────────────────
@app.middleware("http")
async def _add_timing_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Response-Time"] = f"{(time.perf_counter() - start) * 1000:.1f}ms"
    return response

# ── Routes ───────────────────────────────────────────────────────
app.include_router(v1_router)

# ── Startup ──────────────────────────────────────────────────────
_WARM_QUERIES = [
    "how to prepare for placement",
    "skill gap analysis",
    "resume tips",
    "placement readiness score",
    "interview preparation tips",
]

_startup_time: float = 0.0


@app.on_event("startup")
async def _startup():
    global _startup_time
    start = time.perf_counter()

    from app.services.embeddings.service import eagerly_load_local_model, get_embeddings
    print("[Startup] Loading local embedding model…")
    await asyncio.to_thread(eagerly_load_local_model)

    print("[Startup] Pre-warming embeddings…")
    await asyncio.gather(*[get_embeddings(q) for q in _WARM_QUERIES], return_exceptions=True)

    _startup_time = time.perf_counter() - start
    print(f"[Startup] ✅ Ready in {_startup_time:.2f}s")


# ── Root health (legacy compat) ──────────────────────────────────
@app.get("/")
async def root():
    from app.core.cache import health as cache_health
    from app.core.db import health as mongo_health
    from app.services.embeddings.service import get_model_status
    from app.services.retrieval.vector_db import health as vector_health
    import os

    cache_status = await cache_health()
    mongo_status = mongo_health()
    vector_status = await vector_health()
    all_ok = mongo_status.get("status") == "ok" and cache_status.get("provider") in ("redis", "memory")
    return {
        "status": "healthy" if all_ok else "degraded",
        "version": "1.1.0",
        "startup_time_seconds": round(_startup_time, 2),
        "dependencies": {
            "mongodb": mongo_status,
            "cache": cache_status,
            "vector_db": vector_status,
            "embedding_model": get_model_status(),
            "llm_configured": bool(os.getenv("AZURE_OPENAI_API_KEY") or os.getenv("GROQ_API_KEY")),
        },
    }


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=True)
