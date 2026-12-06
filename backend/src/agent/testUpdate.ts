import { processTestDocument } from "./documentProcessor";

async function main() {
    const document = await processTestDocument();

    console.log("\nDocument processed:");
    console.log("Title:", document.title);
    console.log("Source:", document.sourceUrl);
    console.log("Content length:", document.content.length);
    console.log(
        "Contains renamed interface:",
        document.content.includes("GatewayVoiceStateUpdateArya")
    );
    console.log("SHA-256:", document.contentHash);
}

main().catch(error => {
    console.error("Test processing failed:", error);
    process.exit(1);
});