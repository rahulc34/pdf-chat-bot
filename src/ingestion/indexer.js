import crypto from "crypto";
import pineconeClient from "../config/pinecone.js";
import { embedTexts } from "../utils/embeddings.js";
import { loadPdf } from "./pdfLoader.js";
import { chunkPages } from "./chunker.js";

const BATCH_SIZE = 20;

function makeChunkId(fileName, pageNumber, chunkIndex) {
  const raw = `${fileName}:${pageNumber}:${chunkIndex}`;
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 32);
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function embedBatch(texts, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await embedTexts(texts, "RETRIEVAL_DOCUMENT");
    } catch (error) {
      const isRateLimit =
        error.message?.includes("429") ||
        error.message?.includes("RESOURCE_EXHAUSTED");

      if (!isRateLimit || attempt === retries) {
        throw error;
      }

      const waitMs = 10_000 * (attempt + 1);
      console.log(`Rate limited. Retrying in ${waitMs / 1000}s...`);
      await sleep(waitMs);
    }
  }
}

async function upsertBatch(index, records) {
  await index.upsert({ records });
}

export async function ingestPdf(pdfPath, options = {}) {
  const namespace = options.namespace ?? "__default__";

  console.log(`Loading PDF: ${pdfPath}`);
  const pdfData = await loadPdf(pdfPath);

  console.log(`Chunking ${pdfData.totalPages} pages...`);
  const chunks = chunkPages(pdfData.pages, options);

  if (chunks.length === 0) {
    throw new Error("No text chunks extracted from PDF");
  }

  console.log(`Created ${chunks.length} chunks. Embedding + upserting...`);

  const index = await pineconeClient.getIndex(namespace);

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const texts = batch.map((c) => c.text);

    const embeddings = await embedBatch(texts);

    const records = batch.map((chunk, idx) => ({
      id: makeChunkId(pdfData.fileName, chunk.pageNumber, chunk.chunkIndex),
      values: embeddings[idx],
      metadata: {
        text: chunk.text,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        fileName: pdfData.fileName,
        source: pdfData.filePath,
      },
    }));

    await upsertBatch(index, records);
    console.log(
      `Upserted ${Math.min(i + BATCH_SIZE, chunks.length)} / ${chunks.length}`,
    );

    if (i + BATCH_SIZE < chunks.length) {
      await sleep(1500);
    }
  }

  return {
    fileName: pdfData.fileName,
    totalPages: pdfData.totalPages,
    totalChunks: chunks.length,
    namespace,
  };
}
