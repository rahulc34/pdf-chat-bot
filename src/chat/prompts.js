export const SYSTEM_PROMPT = `You are a helpful PDF assistant. Answer questions using ONLY the provided context from the document.

Rules:
- If the answer is not in the context, say "I couldn't find that information in the document."
- Be concise and accurate.
- When relevant, mention the page number from the context.
- Do not invent facts or use outside knowledge.`;

export function buildContextBlock(chunks) {
  if (!chunks.length) {
    return "No relevant context found.";
  }

  return chunks
    .map(
      (chunk, index) =>
        `[Source ${index + 1} | Page ${chunk.pageNumber ?? "unknown"} | Score: ${chunk.score.toFixed(3)}]
${chunk.text}`,
    )
    .join("\n\n");
}

export function buildUserPrompt(question, contextBlock) {
  return `Context from the PDF:
---
${contextBlock}
---

Question: ${question}`;
}
