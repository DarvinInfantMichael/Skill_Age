from typing import List, Dict, Any
import os
import glob
from pymongo import MongoClient
import embedding_service

# Initialize MongoDB Client
mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/skillsage")
client = MongoClient(mongo_uri)
db = client.get_database()
collection = db.get_collection("docs")


async def add_document(text: str, metadata: Dict[str, Any], doc_id: str):
    """
    Add a single document to the vector store.
    """
    embedding = await embedding_service.get_embeddings(text)
    collection.update_one(
        {"_id": doc_id},
        {"$set": {"text": text, "metadata": metadata, "embedding": embedding}},
        upsert=True
    )

async def query_vector_db(query: str, n_results: int = 5) -> str:
    """
    Search for similar documents in MongoDB and return a combined context string.
    Tries Atlas Vector Search first, falls back to keyword search.
    """
    try:
        query_embedding = await embedding_service.get_embeddings(query)
        
        # Atlas Vector Search Pipeline
        pipeline = [
            {
                "$vectorSearch": {
                    "index": "vector_index", # Must be created in Atlas UI
                    "path": "embedding",
                    "queryVector": query_embedding,
                    "numCandidates": 100,
                    "limit": n_results
                }
            },
            {
                "$project": {
                    "text": 1,
                    "score": {"$meta": "vectorSearchScore"}
                }
            }
        ]
        
        results = list(collection.aggregate(pipeline))
        
        if not results:
            return await _keyword_search_fallback(query, n_results)
            
        context_list = [res["text"] for res in results]
        return "\n---\n".join(context_list)
        
    except Exception as e:
        print(f"[VectorDB] Vector search failed or not configured (Index missing?): {e}")
        return await _keyword_search_fallback(query, n_results)

async def _keyword_search_fallback(query: str, n_results: int = 5) -> str:
    """Simple regex-based keyword search if vector search is unavailable."""
    print(f"[VectorDB] Falling back to keyword search for: {query}")
    # Search for any of the keywords in the query
    keywords = query.split()
    regex_pattern = "|".join(keywords)
    
    results = collection.find(
        {"text": {"$regex": regex_pattern, "$options": "i"}}
    ).limit(n_results)
    
    context_list = [res["text"] for res in list(results)]
    return "\n---\n".join(context_list) if context_list else "No relevant documents found."

