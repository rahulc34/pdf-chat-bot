import dotenv from "dotenv";
import { Pinecone } from "@pinecone-database/pinecone";

dotenv.config();

class PineconeClient {
  constructor() {
    if (PineconeClient.instance) return PineconeClient.instance;

    const apiKey = process.env.PINECONE_API_KEY;
    const indexName = process.env.PINECONE_INDEX_NAME;

    if (!apiKey || !indexName) {
      throw new Error("PINECONE_API_KEY and PINECONE_INDEX_NAME are required");
    }

    this.pc = new Pinecone({ apiKey });
    this.indexName = indexName;

    PineconeClient.instance = this;
  }

  async getIndex(namespace = "__default__") {
    const indexModel = await this.pc.describeIndex(this.indexName);
    return this.pc.index({ host: indexModel.host }).namespace(namespace);
  }
}

export default new PineconeClient();
