
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import dotenv from "dotenv";

import { processTestDocument } from "./documentProcessor.js";
import { detectChange } from "./changeDetector.js";
import { saveDocumentMetadata } from "./metadataManager.js";
import { updateDocumentVectors } from "./vectorUpdater.js";
import { logDocumentUpdate } from "./updateLogger.js";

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

        const result = await client.callTool({
            name: "connect",
            arguments: { connectionString }
        });

        const connectionId = (
            result.structuredContent as { connectionId: string }
        ).connectionId;

        console.log("MongoDB connected!");

        // 1. Process document
        const document = await processTestDocument();

        console.log("\nProcessed:", document.title);
        console.log("SHA-256:", document.contentHash);

        // 2. Detect changes
        const status = await detectChange(
            client,
            connectionId,
            document.sourceUrl,
            document.contentHash
        );

        console.log("\nChange status:", status);

        // 3. Skip if unchanged
        if (status === "unchanged") {
            console.log("Document is unchanged. Skipping vector update.");
            return;
        }

        // 4. Update vectors
        const documentChunks = await updateDocumentVectors(document);

        // 5. Save metadata only after successful vector update
        const saved = await saveDocumentMetadata(
            client,
            connectionId,
            {
                sourceUrl: document.sourceUrl,
                title: document.title,
                contentHash: document.contentHash,
                content: document.content
            }
        );

        console.log("\nMetadata saved:");
        console.dir(saved.structuredContent, { depth: null });

        // 6. Log the update
        const logResult = await logDocumentUpdate(client, connectionId, {
            sourceUrl: document.sourceUrl,
            title: document.title,
            changeType: status,
            contentHash: document.contentHash,
            chunkCount: documentChunks || 0
        });
        console.log("\nDocument update logged:");
        console.dir(logResult.structuredContent, { depth: null });

    } finally {
        await client.close();
    }
}

main().catch(error => {
    console.error("Document update failed:", error);
    process.exit(1);
});
