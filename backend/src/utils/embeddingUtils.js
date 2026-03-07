/**
 * Utility functions for text embeddings and similarity calculations
 * Used for advanced RAG functionality
 */

/**
 * Simple TF-IDF based text similarity (cosine similarity)
 * This is a lightweight alternative to full embedding models
 * @param {String} text1 - First text
 * @param {String} text2 - Second text
 * @returns {Number} Similarity score between 0 and 1
 */
function cosineSimilarity(text1, text2) {
  const tokens1 = tokenize(text1);
  const tokens2 = tokenize(text2);

  const vector1 = createVector(tokens1);
  const vector2 = createVector(tokens2);

  return calculateCosineSimilarity(vector1, vector2);
}

/**
 * Tokenize text into words
 * @param {String} text - Input text
 * @returns {Array} Array of tokens
 */
function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2); // Filter out very short words
}

/**
 * Create a frequency vector from tokens
 * @param {Array} tokens - Array of tokens
 * @returns {Object} Frequency map
 */
function createVector(tokens) {
  const vector = {};
  tokens.forEach((token) => {
    vector[token] = (vector[token] || 0) + 1;
  });
  return vector;
}

/**
 * Calculate cosine similarity between two vectors
 * @param {Object} vec1 - First vector
 * @param {Object} vec2 - Second vector
 * @returns {Number} Similarity score
 */
function calculateCosineSimilarity(vec1, vec2) {
  const allKeys = new Set([...Object.keys(vec1), ...Object.keys(vec2)]);

  let dotProduct = 0;
  let magnitude1 = 0;
  let magnitude2 = 0;

  allKeys.forEach((key) => {
    const val1 = vec1[key] || 0;
    const val2 = vec2[key] || 0;

    dotProduct += val1 * val2;
    magnitude1 += val1 * val1;
    magnitude2 += val2 * val2;
  });

  magnitude1 = Math.sqrt(magnitude1);
  magnitude2 = Math.sqrt(magnitude2);

  if (magnitude1 === 0 || magnitude2 === 0) {
    return 0;
  }

  return dotProduct / (magnitude1 * magnitude2);
}

/**
 * Rank documents by relevance to a query
 * @param {String} query - Search query
 * @param {Array} documents - Array of document objects with 'text' field
 * @param {Number} topK - Number of top results to return
 * @returns {Array} Sorted array of documents with similarity scores
 */
function rankDocuments(query, documents, topK = 5) {
  if (!query || !documents || documents.length === 0) {
    return [];
  }

  const scoredDocs = documents.map((doc) => {
    const text = typeof doc === "string" ? doc : doc.text || "";
    const similarity = cosineSimilarity(query, text);

    return {
      ...doc,
      relevanceScore: similarity,
    };
  });

  // Sort by relevance and return top K
  return scoredDocs
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, topK);
}

/**
 * Extract keywords from text using simple frequency analysis
 * @param {String} text - Input text
 * @param {Number} topN - Number of top keywords to extract
 * @returns {Array} Array of top keywords
 */
function extractKeywords(text, topN = 10) {
  const tokens = tokenize(text);

  // Common stop words to filter out
  const stopWords = new Set([
    "the",
    "is",
    "at",
    "which",
    "on",
    "and",
    "a",
    "an",
    "as",
    "are",
    "was",
    "were",
    "been",
    "be",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "can",
    "this",
    "that",
    "these",
    "those",
    "i",
    "you",
    "he",
    "she",
    "it",
    "we",
    "they",
    "what",
    "who",
    "when",
    "where",
    "why",
    "how",
    "all",
    "each",
    "every",
    "both",
    "few",
    "more",
    "most",
    "other",
    "some",
    "such",
    "no",
    "nor",
    "not",
    "only",
    "own",
    "same",
    "so",
    "than",
    "too",
    "very",
    "just",
    "but",
    "for",
    "with",
    "about",
    "from",
    "into",
    "through",
    "during",
    "before",
    "after",
    "above",
    "below",
    "to",
    "up",
    "down",
    "in",
    "out",
    "off",
    "over",
    "under",
  ]);

  const filteredTokens = tokens.filter((token) => !stopWords.has(token));
  const frequency = createVector(filteredTokens);

  // Sort by frequency and return top N
  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word]) => word);
}

/**
 * Calculate BM25 score for document ranking (more sophisticated than TF-IDF)
 * @param {String} query - Search query
 * @param {String} document - Document text
 * @param {Array} corpus - Array of all documents for IDF calculation
 * @param {Number} k1 - BM25 parameter (default: 1.5)
 * @param {Number} b - BM25 parameter (default: 0.75)
 * @returns {Number} BM25 score
 */
function calculateBM25(query, document, corpus, k1 = 1.5, b = 0.75) {
  const queryTokens = tokenize(query);
  const docTokens = tokenize(document);
  const docLength = docTokens.length;

  // Calculate average document length
  const avgDocLength =
    corpus.reduce((sum, doc) => sum + tokenize(doc).length, 0) / corpus.length;

  let score = 0;

  queryTokens.forEach((term) => {
    // Term frequency in document
    const tf = docTokens.filter((t) => t === term).length;

    // Document frequency (number of documents containing the term)
    const df = corpus.filter((doc) => tokenize(doc).includes(term)).length;

    // Inverse document frequency
    const idf = Math.log((corpus.length - df + 0.5) / (df + 0.5) + 1);

    // BM25 formula
    const numerator = tf * (k1 + 1);
    const denominator = tf + k1 * (1 - b + b * (docLength / avgDocLength));

    score += idf * (numerator / denominator);
  });

  return score;
}

/**
 * Rank documents using BM25
 * @param {String} query - Search query
 * @param {Array} documents - Array of document objects
 * @param {Number} topK - Number of top results
 * @returns {Array} Ranked documents
 */
function rankDocumentsBM25(query, documents, topK = 5) {
  if (!query || !documents || documents.length === 0) {
    return [];
  }

  const docTexts = documents.map((doc) =>
    typeof doc === "string" ? doc : doc.text || "",
  );

  const scoredDocs = documents.map((doc, index) => {
    const text = docTexts[index];
    const score = calculateBM25(query, text, docTexts);

    return {
      ...doc,
      relevanceScore: score,
    };
  });

  return scoredDocs
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, topK);
}

module.exports = {
  cosineSimilarity,
  tokenize,
  rankDocuments,
  rankDocumentsBM25,
  extractKeywords,
};
