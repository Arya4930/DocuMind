import * as lancedb from "@lancedb/lancedb";

const DB_PATH = "./data/lancedb";
const TABLE_NAME = "documentation";

export async function storeChunks(
    chunks: {
        text: string;
        embedding: number[];
        sourceUrl: string;
        title: string;
        chunkIndex: number;
    }[]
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