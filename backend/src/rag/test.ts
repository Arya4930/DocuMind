import { generateEmbedding } from "./embeder";

async function main() {
    const embedding = await generateEmbedding(
        "Discord.js is a JavaScript library for interacting with the Discord API."
    );

    console.log("Embedding dimensions:", embedding.length);
    console.log("First 10 values:", embedding.slice(0, 10));
}

main().catch(console.error);