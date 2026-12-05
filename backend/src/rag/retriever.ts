import { generateEmbedding } from "./embeder";
import * as lancedb from "@lancedb/lancedb";

const DB_PATH = "./data/lancedb";
const TABLE_NAME = "documentation";

export async function searchDocumentation(query: string, limit = 5) {
    const db = await lancedb.connect(DB_PATH);
    const table = await db.openTable(TABLE_NAME);

    const queryEmbedding = await generateEmbedding(query);

    const results = await table
                .search(queryEmbedding)
                .limit(limit)
                .toArray();
    
    return results;
}
