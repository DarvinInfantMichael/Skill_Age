import os
from typing import Optional

from bson import ObjectId
from pymongo import MongoClient

_client = None
_db = None


def get_database():
    global _client, _db
    if _db is not None:
        return _db

    mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/skillsage")

    # Production-grade connection pooling settings
    _client = MongoClient(
        mongo_uri,
        maxPoolSize=20,                # max concurrent connections per pool
        minPoolSize=2,                 # keep warm connections ready
        maxIdleTimeMS=45_000,          # close idle connections after 45s
        connectTimeoutMS=5_000,        # fail fast on unreachable server
        serverSelectionTimeoutMS=5_000, # fail fast if no suitable server
        retryWrites=True,              # auto-retry transient write failures
        retryReads=True,               # auto-retry transient read failures
    )

    db_name = os.getenv("MONGODB_DB_NAME")
    if db_name:
        _db = _client[db_name]
    else:
        try:
            _db = _client.get_default_database()
        except Exception:
            _db = _client["skillsage"]
    return _db


def to_object_id(value: Optional[str]):
    if not value:
        return None
    if isinstance(value, ObjectId):
        return value
    try:
        return ObjectId(str(value))
    except Exception:
        return None


def health() -> dict:
    """Check MongoDB connectivity for health endpoint."""
    try:
        db = get_database()
        db.command("ping")
        return {"status": "ok", "database": db.name}
    except Exception as exc:
        return {"status": "error", "error": str(exc)}