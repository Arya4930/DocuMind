import type { Client } from "@modelcontextprotocol/sdk/client/index.js";

const DATABASE = "documind";
const COLLECTION = "document_metadata";

export interface DocumentMetadata {
    title: string;
    sourceUrl: string;
    contentHash: string;
    content: string;
}

export async function findDocumentMetadata(client: Client, connectionId: string, sourceUrl: string) {
    return await client.callTool({
        name: "find",
        arguments: {
            connectionId,
            database: DATABASE,
            collection: COLLECTION,
            filter: { sourceUrl },
            limit: 1
        }
    })
}

export async function saveDocumentMetadata(client: Client, connectionId: string, document: DocumentMetadata) {
    return await client.callTool({
        name: "update-many",
        arguments: {
            connectionId,
            database: DATABASE,
            collection: COLLECTION,
            filter: { sourceUrl: document.sourceUrl },
            update: {
                $set: {
                    title: document.title,
                    contentHash: document.contentHash,
                },
                $setOnInsert: {
                    sourceUrl: document.sourceUrl,
                }
            },
            upsert: true
        }
    })
}