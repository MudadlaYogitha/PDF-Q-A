interface DocumentChunk {
  id: string;
  content: string;
  embedding: number[];
  metadata: {
    filename: string;
    chunkIndex: number;
    uploadedAt: string;
  };
}

class VectorStore {
  private documents: Map<string, DocumentChunk[]> = new Map();

  /**
   * Add documents for a session
   */
  addDocument(sessionId: string, chunks: DocumentChunk[]): void {
    const existing = this.documents.get(sessionId) || [];
    this.documents.set(sessionId, [...existing, ...chunks]); // ✅ append instead of overwrite
  }

  /**
   * Find most similar chunks to a query embedding
   */
  findSimilar(
    sessionId: string,
    queryEmbedding: number[],
    topK: number = 3
  ): DocumentChunk[] {
    const chunks = this.documents.get(sessionId) || [];
    if (chunks.length === 0) return [];

    const similarities = chunks.map(chunk => ({
      chunk,
      similarity: this.cosineSimilarity(queryEmbedding, chunk.embedding),
    }));

    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .map(item => item.chunk);
  }

  /**
   * Cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error("Embedding dimensions do not match");
    }

    const dotProduct = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));

    return magnitudeA && magnitudeB ? dotProduct / (magnitudeA * magnitudeB) : 0;
  }

  /**
   * Remove all documents for a session
   */
  clearSession(sessionId: string): void {
    this.documents.delete(sessionId);
  }

  /**
   * Check if a session has stored documents
   */
  hasDocuments(sessionId: string): boolean {
    return (this.documents.get(sessionId)?.length || 0) > 0;
  }
}

export const vectorStore = new VectorStore();
export type { DocumentChunk };
