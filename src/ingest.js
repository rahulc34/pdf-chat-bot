import dotenv from "dotenv";
dotenv.config();

const { ingestPdf } = await import("./ingestion/indexer.js");

const pdfPath = process.argv[2];

if (!pdfPath) {
  console.error("Usage: node src/ingest.js <path-to-pdf>");
  process.exit(1);
}

try {
  const result = await ingestPdf(pdfPath);
  console.log("Ingestion complete:", result);
} catch (error) {
  console.error("Ingestion failed:", error.message);
  process.exit(1);
}
