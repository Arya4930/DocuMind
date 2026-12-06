import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import * as cheerio from "cheerio";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export interface ProcessedDocument {
    sourceUrl: string;
    title: string;
    content: string;
    contentHash: string;
}

export async function processTestDocument(): Promise<ProcessedDocument> {
    const filePath = path.join(__dirname, "../../data/test.html");
    const html = await fs.readFile(filePath, "utf-8");
    const $ = cheerio.load(html);

    const title =
        $("main h1").first().text().trim() ||
        $("h1").first().text().trim() ||
        $("title").text().trim() ||
        "Untitled Document";
    const main = $("main").first();

    const content = (
        main.length > 0 ? main.clone() : $("body").clone()
    )
        .find("script, style, noscript")
        .remove()
        .end()
        .text()
        .replace(/\s+/g, " ")
        .trim();

    const contentHash = crypto.createHash("sha256").update(content).digest("hex");

    return {
        sourceUrl: "https://discord.js.org/docs/packages/discord.js/14.28.1/GatewayVoiceStateUpdateData:Interface",
        title,
        content,
        contentHash
    };
}