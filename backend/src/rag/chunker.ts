import { encodingForModel } from "js-tiktoken";

const encoder = encodingForModel("gpt-4");

const CHUNK_SIZE = 1000; // Number of tokens per chunk
const CHUNK_OVERLAP = 200; // Number of overlapping tokens between chunks

export function chunkText(text: string): string[] {
    const tokens = encoder.encode(text);
    const chunks: string[] = [];

    let start = 0;

    while(start < tokens.length) {
        const end = Math.min(start + CHUNK_SIZE, tokens.length);

        const chunk = encoder.decode(tokens.slice(start, end));
        chunks.push(chunk);
        if(end === tokens.length) break;

        start = end - CHUNK_OVERLAP; // Move back by the overlap amount
    }
    return chunks;
}