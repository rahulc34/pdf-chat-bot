import geminiClient from "../config/gemini.js";

export function l2Normalize(vector) {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  if (norm === 0) return vector;
  return vector.map((value) => value / norm);
}

export async function embedTexts(texts, taskType = "RETRIEVAL_DOCUMENT") {
  const gemini = geminiClient.getClient();
  const input = Array.isArray(texts) ? texts : [texts];

  const response = await gemini.models.embedContent({
    model: geminiClient.embeddingModel,
    contents: input,
    config: {
      taskType,
      outputDimensionality: geminiClient.embeddingDimensions,
    },
  });

  const embeddings = response.embeddings.map((embedding) =>
    l2Normalize(embedding.values),
  );

  return Array.isArray(texts) ? embeddings : embeddings[0];
}

export async function embedQuery(text) {
  return embedTexts(text, "RETRIEVAL_QUERY");
}
