import * as lancedb from "@lancedb/lancedb";

const DB_PATH = "./data/lancedb";
const TABLE_NAME = "documentation";

type DocumentChunk = {
    text: string;
    embedding: number[];
    sourceUrl: string;
    title: string;
    chunkIndex: number;
}

export async function storeChunks(
    chunks: DocumentChunk[]
) {
    const db = await lancedb.connect(DB_PATH);
    const tableNames = await db.tableNames();

    if(tableNames.includes(TABLE_NAME)) {
        await db.dropTable(TABLE_NAME);
    }

    const table = await db.createTable(TABLE_NAME, chunks);

    console.log(`Stored ${chunks.length} chunks in LanceDB at ${DB_PATH}`);

    return table;
}

export async function replaceDocumentChunks(sourceUrl: string, chunks: DocumentChunk[]) {
    if(chunks.length === 0) {
        throw new Error("Cannot replace a document with zero chunks");

        const db = await lancedb.connect(DB_PATH);
        const tableNames = await db.tableNames();

        if(!tableNames.includes(TABLE_NAME)) {
            const table = await db.createTable(TABLE_NAME, chunks);
            console.log(`Created new table and stored ${chunks.length} chunks in LanceDB at ${DB_PATH}`);
            return table;
        }

        const table = await db.openTable(TABLE_NAME);

        const escapedUrl = sourceUrl.replace(/'/g, "''");
        await table.delete(`sourceUrl = '${escapedUrl}'`);
        await table.add(chunks);

        console.log(`Replaced document chunks for ${sourceUrl} with ${chunks.length} new chunks in LanceDB at ${DB_PATH}`);

        return table;
    }
}