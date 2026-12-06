

# DocuMind

**An agentic documentation RAG system that keeps its knowledge base in sync with changing documentation.**

DocuMind is a local-first project that crawls technical documentation, extracts relevant content, converts it into vector embeddings, and makes it searchable through Retrieval-Augmented Generation (RAG).

The long-term goal is to build an agent that can detect documentation changes, update only the affected vectors, and maintain an update history through MongoDB MCP.

## Features

### Implemented
- **Documentation extraction:** Extracts meaningful content from HTML documentation using Cheerio.
- **JavaScript-rendered pages:** Uses Playwright for documentation sites that require browser rendering.
- **Text chunking:** Splits extracted documentation into smaller, overlapping chunks using tokenization.
- **Local embeddings:** Generates vector embeddings using Ollama and `nomic-embed-text`.
- **Vector storage:** Stores document chunks and their embeddings in LanceDB.
- **Semantic retrieval:** Retrieves relevant documentation chunks based on a user's query.
- **Local answer generation:** Uses Ollama with `qwen2.5:3b` to generate answers grounded in retrieved context.
- **Change detection prototype:** Generates SHA-256 hashes of extracted document content to identify modifications.

### Planned
- **Incremental vector updates:** Re-embed and replace only the chunks belonging to a modified document.
- **MongoDB MCP integration:** Use MongoDB MCP tools to maintain document metadata and update logs.
- **Agent orchestration:** Coordinate document processing, change detection, vector updates, and logging.
- **GitHub webhook integration:** Automatically trigger documentation updates when changes are detected in a repository or documentation source.
- **Agent Skill generation:** Generate reusable `SKILL.md` packages from indexed documentation.

## Architecture

```mermaid
flowchart TD
    A[Documentation URL / HTML] --> B[Document Extraction]
    B --> C[Text Chunking]
    C --> D[Ollama Embeddings]
    D --> E[(LanceDB)]
    F[User Query] --> G[Query Embedding]
    G --> E
    E --> H[Relevant Context]
    H --> I[Ollama LLM]
    I --> J[Generated Answer]

    K[Updated Document] --> L[Change Detection]
    L --> M[Agent]
    M --> D
    M --> N[MongoDB MCP]
```

## Tech Stack

| Component | Technology |
|---|---|
| Language | TypeScript |
| Frontend | Next.js |
| Backend | Node.js, Express |
| HTML extraction | Cheerio |
| Browser automation | Playwright |
| Chunking | js-tiktoken |
| LLM runtime | Ollama |
| Generation model | qwen2.5:3b |
| Embedding model | nomic-embed-text |
| Vector database | LanceDB |
| Metadata and update logs | MongoDB (planned through MCP) |
| Agent communication | Model Context Protocol (MCP) |

## How It Works

### 1. Documentation ingestion

DocuMind accepts documentation pages and extracts their meaningful content. For JavaScript-rendered documentation, Playwright can render the page before extraction.

### 2. Chunking

Extracted text is split into smaller chunks to make semantic retrieval more effective.

The current configuration uses:

- Chunk size: 500 tokens
- Chunk overlap: 75 tokens

### 3. Embedding generation

Each chunk is converted into a vector embedding using the local `nomic-embed-text` model through Ollama.

### 4. Vector storage

The generated embeddings, document text, source URL, title, and chunk index are stored in LanceDB.

### 5. Retrieval and generation

When a user asks a question:

1. The query is converted into an embedding.
2. LanceDB retrieves the most relevant chunks.
3. Retrieved content is passed to the local LLM.
4. The LLM generates an answer using the retrieved documentation as context.

### 6. Incremental updates (in development)

Instead of rebuilding the entire vector database whenever documentation changes, DocuMind aims to:

1. Process the updated document.
2. Generate a SHA-256 content hash.
3. Compare it with the previously stored hash.
4. Skip processing if the document is unchanged.
5. Re-chunk and re-embed the document if it has changed.
6. Replace only that document's vectors in LanceDB.
7. Record the update and metadata through MongoDB MCP.

## Local Setup

### Prerequisites

- Node.js
- pnpm
- Ollama
- LanceDB-compatible environment

### Install dependencies

```bash
pnpm install
```

### Pull the required Ollama models

```bash
ollama pull qwen2.5:3b
ollama pull nomic-embed-text
```

Make sure Ollama is running before executing the RAG pipeline.

### Run the project

Use the available scripts in `package.json` for crawling, ingestion, and querying.

For the current document-processing test:

```bash
pnpm test:update
```

This processes `data/test.html`, extracts its content, and prints its SHA-256 hash.

Modify the HTML and run the command again to verify change detection.

## Project Structure

```text
DocuMind/
├── data/
│   ├── discord_docs.json
│   ├── test.html
│   └── lancedb/
│
├── src/
│   ├── agent/
│   │   ├── documentProcessor.ts
│   │   └── testUpdate.ts
│   │
│   ├── crawler/
│   │   └── discordCrawler.ts
│   │
│   └── rag/
│       ├── chunker.ts
│       ├── embedder.ts
│       ├── vectorStore.ts
│       ├── ingest.ts
│       ├── retriever.ts
│       ├── generator.ts
│       └── query.ts
│
├── package.json
└── README.md
```

*The structure represents the current project layout and may evolve as development continues.*

## Project Goals

DocuMind is an experiment in combining several technologies into one practical system:

- Retrieval-Augmented Generation for technical documentation.
- Local LLM inference and embedding generation.
- Semantic vector search.
- Incremental data processing instead of full re-ingestion.
- Agentic workflows with deterministic tools.
- MCP integration for interacting with external systems.

The eventual goal is to make documentation a continuously maintained knowledge source rather than a static collection of scraped pages.

---