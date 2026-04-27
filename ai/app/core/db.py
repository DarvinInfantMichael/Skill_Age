"""
MongoDB connection management.
"""
import os
from typing import Optional

from bson import ObjectId
from pymongo import MongoClient

from app.core.config import settings

_client = None
_db = None


def get_database():
    global _client, _db
    if _db is not None:
        return _db

    _client = MongoClient(
        settings.MONGODB_URI,
        maxPoolSize=20,
        minPoolSize=2,
        maxIdleTimeMS=45_000,
        connectTimeoutMS=5_000,
        serverSelectionTimeoutMS=5_000,
        retryWrites=True,
        retryReads=True,
    )

    if settings.MONGODB_DB_NAME:
        _db = _client[settings.MONGODB_DB_NAME]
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
    """Check MongoDB connectivity."""
    try:
        db = get_database()
        db.command("ping")
        return {"status": "ok", "database": db.name}
    except Exception as exc:
        return {"status": "error", "error": str(exc)}
