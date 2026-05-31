import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

class GeminiClient {
  constructor() {
    if (GeminiClient.instance) return GeminiClient.instance;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing in .env");
    }

    this.client = new GoogleGenAI({ apiKey });
    this.embeddingModel = "gemini-embedding-001";
    this.embeddingDimensions = Number(process.env.EMBEDDING_DIMENSIONS) || 1536;
    this.chatModel = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash";

    GeminiClient.instance = this;
  }

  getClient() {
    return this.client;
  }
}

export default new GeminiClient();
