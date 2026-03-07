from sentence_transformers import SentenceTransformer
import os
from typing import List

# Load a lightweight local model
model_name = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
model = None

def get_model():
    global model
    if model is None:
        model = SentenceTransformer(model_name)
    return model

async def get_embeddings(text: str) -> List[float]:
    """
    Generate embeddings for a single string.
    """
    m = get_model()
    embeddings = m.encode(text).tolist()
    return embeddings

async def get_bulk_embeddings(texts: List[str]) -> List[List[float]]:
    """
    Generate embeddings for multiple strings efficiently.
    """
    m = get_model()
    embeddings = m.encode(texts).tolist()
    return embeddings
