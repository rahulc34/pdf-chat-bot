import fs from "fs";
import path from "path";
import { PDFParse } from "pdf-parse";

export async function loadPdf(pdfPath) {
  const absolutePath = path.resolve(pdfPath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`PDF not found: ${absolutePath}`);
  }

  const pdfBuffer = fs.readFileSync(absolutePath);
  const parser = new PDFParse({ data: pdfBuffer });

  try {
    const result = await parser.getText();

    return {
      fileName: path.basename(absolutePath),
      filePath: absolutePath,
      totalPages: result.pages.length,
      fullText: result.text.trim(),
      pages: result.pages.map((page) => ({
        pageNumber: page.num,
        text: page.text.trim(),
      })),
    };
  } finally {
    await parser.destroy();
  }
}
