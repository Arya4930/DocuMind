import fs from "node:fs/promises";

import { chunkText } from "./chunker";
import { generateEmbedding } from "./embeder";
import { storeChunks } from "./vectorStore";

interface DocumentationPage {
    url: string;
    title: string;
    content: string;
}

async function main() {
    const rawData = await fs.readFile("./data/discord_docs.json", "utf-8");

    const pages: DocumentationPage[] = JSON.parse(rawData);
    const records = [];

    for(const [pageIndex, page] of pages.entries()) {
        console.log(`Processing page ${pageIndex + 1}/${pages.length}: ${page.url}`);

        const chunks = chunkText(page.content);

        for(const [chunkIndex, chunk] of chunks.entries()) {
            const embedding = await generateEmbedding(chunk);

            records.push({
                text: chunk,
                embedding,
                sourceUrl: page.url,
                title: page.title,
                chunkIndex
            });
        }
    }

    await storeChunks(records);

    console.log("All pages processed and stored successfully.");
    console.log("Pages processed:", pages.length);
    console.log("Total chunks stored:", records.length);
}

main().catch(console.error);