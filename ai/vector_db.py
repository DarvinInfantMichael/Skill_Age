import chromadb
from typing import List, Dict, Any
import os

# Initialize Chromadb (local ephemeral by default)
client = chromadb.Client()
collection = client.get_or_create_collection("skillsage_docs")

async def add_document(text: str, metadata: Dict[str, Any], doc_id: str):
    """
    Add a document to the vector store.
    """
    collection.add(
        documents=[text],
        metadatas=[metadata],
        ids=[doc_id]
    )

async def query_vector_db(query: str, n_results: int = 5) -> Dict[str, Any]:
    """
    Search for similar documents in the vector store.
    """
    results = collection.query(
        query_texts=[query],
        n_results=n_results
    )
    return results
