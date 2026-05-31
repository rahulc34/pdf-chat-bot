# PDF ChatBot

A RAG (Retrieval-Augmented Generation) chatbot that lets you ask questions about PDF documents. Built with **Gemini** for embeddings and chat, **Pinecone** for vector storage, and a Node.js CLI.

## How it works

```
PDF → extract text → chunk → embed (Gemini) → store (Pinecone)
Question → embed query → search Pinecone → build context → answer (Gemini)
```

## Prerequisites

- Node.js 20+
- [Gemini API key](https://aistudio.google.com/apikey)
- [Pinecone](https://www.pinecone.io/) account and API key
- A Pinecone **dense** index with **1536 dimensions** and **cosine** metric

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=pdf-chatbot
EMBEDDING_DIMENSIONS=1536
GEMINI_CHAT_MODEL=gemini-2.5-flash
```

3. Create a Pinecone index (via console):

| Setting    | Value   |
|------------|---------|
| Dimensions | 1536    |
| Metric     | cosine  |
| Type       | Dense   |

## Usage

Run all commands from the `PdfChatBot` directory.

### 1. Ingest a PDF

Index a PDF into Pinecone (extract, chunk, embed, upsert):

```bash
npm run ingest -- ./path/to/your-document.pdf
```

### 2. Chat with the document

Start the interactive CLI:

```bash
npm start
```

**Commands while chatting:**

| Input           | Action                    |
|-----------------|---------------------------|
| Any question    | Ask about the PDF         |
| `clear`         | Reset conversation history |
| `exit` / `quit` | Exit the chatbot          |

## Project structure

```
PdfChatBot/
├── src/
│   ├── config/
│   │   ├── gemini.js       # Gemini client (embeddings + chat)
│   │   └── pinecone.js     # Pinecone client
│   ├── ingestion/
│   │   ├── pdfLoader.js    # PDF text extraction
│   │   ├── chunker.js      # Split pages into chunks
│   │   └── indexer.js      # Embed + upsert to Pinecone
│   ├── retrieval/
│   │   └── vectorStore.js  # Query Pinecone for similar chunks
│   ├── chat/
│   │   ├── prompts.js      # System prompt + context formatting
│   │   └── ragService.js   # RAG pipeline + conversation history
│   ├── utils/
│   │   └── embeddings.js   # Shared Gemini embedding helpers
│   ├── ingest.js           # CLI entry for ingestion
│   └── index.js            # CLI entry for chat
├── .env
└── package.json
```

## Models

| Purpose    | Model                 | Notes                          |
|------------|-----------------------|--------------------------------|
| Embeddings | `gemini-embedding-001`| 1536 dims (configurable)       |
| Chat       | `gemini-2.5-flash`    | Override via `GEMINI_CHAT_MODEL` |

Document chunks use `RETRIEVAL_DOCUMENT`; user queries use `RETRIEVAL_QUERY`.

## Troubleshooting

### `429` / Rate limited

Gemini free tier has strict limits on embeddings and chat requests.

- Use `gemini-2.5-flash` for chat (avoid `gemini-2.0-flash` on free tier)
- Wait a minute and retry — ingestion includes automatic backoff
- Enable billing on Google AI Studio for higher limits

### Vector dimension mismatch

If you see `Vector dimension X does not match the dimension of the index Y`:

- Set `EMBEDDING_DIMENSIONS` in `.env` to match your Pinecone index
- Default is `1536` for this project

### `OPENAI_API_KEY` / env not loading

Ensure `.env` is in the `PdfChatBot` root and you run commands from that directory.

### Empty or wrong answers

- Confirm ingestion completed (`Upserted N / N` with no errors)
- Check Pinecone console for vectors in the `__default__` namespace
- Scanned PDFs (image-only) need OCR — this tool only reads text layers

## License

ISC
