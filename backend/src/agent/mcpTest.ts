
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import dotenv from "dotenv";
import { processTestDocument } from "./documentProcessor.js";
import { saveDocumentMetadata, findDocumentMetadata } from "./metadataManager.js";
import { detectChange } from "./changeDetector.js";

dotenv.config();

async function main() {
    const connectionString = process.env.MDB_MCP_CONNECTION_STRING;

    if (!connectionString) {
        throw new Error("MDB_MCP_CONNECTION_STRING is not configured");
    }

    const transport = new StdioClientTransport({
        command: "pnpm.cmd",
        args: ["dlx", "mongodb-mcp-server@latest"],
        stderr: "inherit"
    });

    const client = new Client({
        name: "documind",
        version: "1.0.0"
    });

    try {
        console.log("Connecting to MongoDB MCP...");

        await client.connect(transport);

        console.log("\nConnected successfully!");

        const result = await client.callTool({
            name: "connect",
            arguments: {
                connectionString
            }
        });

        console.log("\nMongoDB connection result:");
        console.dir(result, { depth: null });

        const connectionId = (
            result.structuredContent as { connectionId: string }
        ).connectionId;

        // const insertResult = await client.callTool({
        //     name: "insert-many",
        //     arguments: {
        //         connectionId,
        //         database: "documind",
        //         collection: "document_metadata",
        //         documents: [
        //             {
        //                 sourceUrl: "https://discord.js.org/docs/packages/discord.js/14.28.1/GatewayVoiceStateUpdateData:Interface",
        //                 title: "interface GatewayVoiceStateUpdateArya",
        //                 contentHash: "test-hash",
        //                 updatedAt: new Date().toISOString()
        //             }
        //         ]
        //     }
        // });

        // console.log("\nInsert result:");
        // console.dir(insertResult, { depth: null });

        const document = await processTestDocument();

        const changeStatus = await detectChange(client, connectionId, document.sourceUrl, document.contentHash);

        console.log(`\nChange status: ${changeStatus}`);

        // const existing = await findDocumentMetadata(client, connectionId, document.sourceUrl);

        // console.log("\nExisting metadata:");
        // console.dir(existing, { depth: null });

        // const saved = await saveDocumentMetadata(client, connectionId, {
        //     title: document.title,
        //     sourceUrl: document.sourceUrl,
        //     contentHash: document.contentHash,
        //     content: document.content
        // });

        // console.log("\nSaved metadata result:");
        // console.dir(saved, { depth: null });
    } finally {
        await client.close();
    }
}

main().catch(error => {
    console.error("MCP connection failed:", error);
    process.exit(1);
});
