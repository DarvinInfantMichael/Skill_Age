import chromadb
from typing import List, Dict, Any
import os
import glob
from chromadb.api.types import Documents, EmbeddingFunction, Embeddings
import embedding_service

class LocalEmbeddingFunction(EmbeddingFunction):
    def __call__(self, input: Documents) -> Embeddings:
        m = embedding_service.get_model()
        return m.encode(input).tolist()

# Initialize Chromadb (local ephemeral by default)
client = chromadb.Client()
emb_fn = LocalEmbeddingFunction()
collection = client.get_or_create_collection("skillsage_docs", embedding_function=emb_fn)

def index_docs_folder(docs_path: str):
    """
    Index all markdown files in the specified directory.
    """
    files = glob.glob(os.path.join(docs_path, "*.md"))
    print(f"Indexing {len(files)} documents from {docs_path}...")
    
    documents = []
    metadatas = []
    ids = []
    
    for file_path in files:
        file_name = os.path.basename(file_path)
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
                # Basic chunking: split by paragraphs
                chunks = content.split("\n\n")
                for i, chunk in enumerate(chunks):
                    clean_chunk = chunk.strip()
                    if len(clean_chunk) > 50:
                        documents.append(clean_chunk)
                        metadatas.append({"source": file_name, "chunk": i})
                        ids.append(f"{file_name}_{i}")
        except Exception as e:
            print(f"Error reading {file_path}: {e}")
    
    if documents:
        collection.add(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
        print(f"Successfully indexed {len(documents)} chunks.")

async def add_document(text: str, metadata: Dict[str, Any], doc_id: str):
    """
    Add a document to the vector store.
    """
    collection.add(
        documents=[text],
        metadatas=[metadata],
        ids=[doc_id]
    )

async def query_vector_db(query: str, n_results: int = 5) -> str:
    """
    Search for similar documents in the vector store and return a combined context string.
    """
    results = collection.query(
        query_texts=[query],
        n_results=n_results
    )
    
    context_list = results.get("documents", [[]])[0]
    return "\n---\n".join(context_list)

