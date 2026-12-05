
import { searchDocumentation } from "./retriever";

async function main() {
    const query = "How do I create a Discord client?";

    const results = await searchDocumentation(query, 5);

    console.log("Query:", query);
    console.log("\nRelevant documentation:\n");

    results.forEach((result, index) => {
        console.log(`\nResult ${index + 1}`);
        console.log("Title:", result.title);
        console.log("URL:", result.sourceUrl);
        console.log("Distance:", result._distance);
        console.log("Content:", result.text.slice(0, 500));
    });
}

main().catch(console.error);
