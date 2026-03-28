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
    _client = MongoClient(mongo_uri)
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