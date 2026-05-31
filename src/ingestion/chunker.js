const DEFAULT_CHUNK_SIZE = 1000; // characters
const DEFAULT_OVERLAP = 200;

export function chunkPages(pages, options = {}) {
  const chunkSize = options.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const overlap = options.overlap ?? DEFAULT_OVERLAP;

  const chunks = [];

  for (const page of pages) {
    const text = page.text?.trim();
    if (!text) continue;

    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      const chunkText = text.slice(start, end).trim();

      if (chunkText) {
        chunks.push({
          text: chunkText,
          pageNumber: page.pageNumber,
          chunkIndex: chunks.length,
        });
      }

      if (end >= text.length) break;
      start += chunkSize - overlap;
    }
  }

  return chunks;
}
