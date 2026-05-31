import pineconeClient from "../config/pinecone.js";
import { embedQuery } from "../utils/embeddings.js";

const DEFAULT_TOP_K = 5;

export async function searchSimilarChunks(query, options = {}) {
  const topK = options.topK ?? DEFAULT_TOP_K;
  const namespace = options.namespace ?? "__default__";
  const minScore = options.minScore ?? 0;

  const queryVector = await embedQuery(query);
  const index = await pineconeClient.getIndex(namespace);

  const results = await index.query({
    topK,
    vector: queryVector,
    includeMetadata: true,
  });

  return (results.matches ?? [])
    .filter((match) => match.score >= minScore)
    .map((match) => ({
      id: match.id,
      score: match.score,
      text: match.metadata?.text ?? "",
      pageNumber: match.metadata?.pageNumber,
      chunkIndex: match.metadata?.chunkIndex,
      fileName: match.metadata?.fileName,
      source: match.metadata?.source,
    }));
}
