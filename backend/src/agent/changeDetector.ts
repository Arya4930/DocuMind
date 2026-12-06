import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { findDocumentMetadata } from "./metadataManager";

export type ChangeStatus = "unchanged" | "changed" | "new";

export async function detectChange(
    client: Client,
    connectionId: string,
    sourceUrl: string,
    newContentHash: string
): Promise<ChangeStatus> {
    const result = await findDocumentMetadata(client, connectionId, sourceUrl);

    const response = result.structuredContent as { documents?: {
        contentHash: string;
    }[] };
    const existingDocument = response.documents?.[0];

    if (!existingDocument) {
        return "new";
    }

    if(existingDocument.contentHash === newContentHash) {
        return "unchanged";
    }

    return "changed";
}