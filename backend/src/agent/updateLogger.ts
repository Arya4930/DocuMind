import type { Client } from "@modelcontextprotocol/sdk/client/index.js";

const DATABASE = "documind";
const COLLECTION = "document_metadata";

export interface UpdateLog {
    sourceUrl: string;
    title: string;
    changeType: "new" | "changed" | "unchanged";
    contentHash: string;
    chunkCount: number;
}

export async function logDocumentUpdate(client: Client, connectionId: string, log: UpdateLog) {
    return await client.callTool({
        name: "insert-many",
        arguments: {
            connectionId,
            database: DATABASE,
            collection: COLLECTION,
            documents: [log]
        }
    })
}