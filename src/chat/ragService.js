import geminiClient from "../config/gemini.js";
import { searchSimilarChunks } from "../retrieval/vectorStore.js";
import {
  SYSTEM_PROMPT,
  buildContextBlock,
  buildUserPrompt,
} from "./prompts.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class RagService {
  constructor() {
    this.history = [];
  }

  resetHistory() {
    this.history = [];
  }

  async generateAnswer() {
    const gemini = geminiClient.getClient();

    for (let attempt = 0; attempt <= 3; attempt++) {
      try {
        return await gemini.models.generateContent({
          model: geminiClient.chatModel,
          contents: this.history,
          config: {
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }],
            },
            temperature: 0.2,
          },
        });
      } catch (error) {
        const isRateLimit =
          error.message?.includes("429") ||
          error.message?.includes("RESOURCE_EXHAUSTED");

        if (!isRateLimit || attempt === 3) {
          throw error;
        }

        const waitMs = 15_000 * (attempt + 1);
        console.log(`Rate limited. Retrying in ${waitMs / 1000}s...`);
        await sleep(waitMs);
      }
    }
  }

  async ask(question, options = {}) {
    if (!question?.trim()) {
      throw new Error("Question is required.");
    }

    const chunks = await searchSimilarChunks(question, options);
    const contextBlock = buildContextBlock(chunks);
    const userPrompt = buildUserPrompt(question, contextBlock);

    this.history.push({
      role: "user",
      parts: [{ text: userPrompt }],
    });

    const response = await this.generateAnswer();
    const answer = response.text;

    this.history.push({
      role: "model",
      parts: [{ text: answer }],
    });

    return {
      answer,
      sources: chunks.map((chunk) => ({
        pageNumber: chunk.pageNumber,
        fileName: chunk.fileName,
        score: chunk.score,
        text: chunk.text.slice(0, 200),
      })),
    };
  }
}

export default new RagService();
