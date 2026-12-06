import { chunkText } from "../rag/chunker.js";
import { generateEmbedding } from "../rag/embeder.js";
import { replaceDocumentChunks } from "../rag/vectorStore.js";
import type { ProcessedDocument } from "./documentProcessor.js";

export async function updateDocumentVectors(document: ProcessedDocument) {
    console.log("\nChunking document...");
    const chunks = chunkText(document.content);
    console.log(`Document chunked into ${chunks.length} chunks.`);

    const records = [];

    for (let i = 0; i < chunks.length; i++) {
        console.log(`Embedding chunk ${i + 1}/${chunks.length}...`);
        const embedding = await generateEmbedding(chunks[i]);

        records.push({
            text: chunks[i],
            embedding,
            sourceUrl: document.sourceUrl,
            title: document.title,
            chunkIndex: i
        })

        console.log(`\nUpdating LanceDB...`);

        await replaceDocumentChunks(document.sourceUrl, records);

        console.log("Document vectors updated successfully!");

        return records.length;
    }
}