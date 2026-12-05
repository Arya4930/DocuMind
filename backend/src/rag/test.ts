
import { askDocumentation } from "./query";

async function main() {
    const question = "How do I create a Discord client?";

    const result = await askDocumentation(question);

    console.log("\nANSWER:\n");
    console.log(result.answer);

    console.log("\nSOURCES:\n");
    console.log(result.sources);
}

main().catch(console.error);
