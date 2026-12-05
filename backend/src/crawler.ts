import axios from "axios";
import * as cheerio from "cheerio";
import fs from "node:fs/promises";
import pLimit from "p-limit";
import path from "node:path";
import type { AnyNode } from "domhandler";
import { chromium, type Browser } from "playwright";

const START_URL = "https://discord.js.org/docs/packages/discord.js/14.28.1";

const MAX_PAGES = 1000;
const CONCURRENCY = 3;
const REQUEST_TIMEOUT = 10000; // 10 seconds

const start = new URL(START_URL);
const allowedPrefix = start.pathname.replace(/\/$/, ""); // Remove trailing slash if present

interface CrawlResult {
    url: string;
    title: string;
    content: string;
    links: string[];
}

const limit = pLimit(CONCURRENCY);

function isAllowedUrl(url: string): boolean {
    try {
        const parsed = new URL(url);

        return (
            parsed.origin === start.origin &&
            (
                parsed.pathname === allowedPrefix ||
                parsed.pathname.startsWith(`${allowedPrefix}/`)
            )
        );
    } catch (error) {
        return false;
    }
}

let browser: Browser;

async function fetchPage(url: string): Promise<string> {
    const page = await browser.newPage();

    try {
        await page.goto(url, {
            waitUntil: "domcontentloaded",
            timeout: REQUEST_TIMEOUT
        });

        await page.waitForTimeout(1500);

        return await page.content();
    } finally {
        await page.close();
    }
}

function extractPage(url: string, html: string): CrawlResult {
    const $ = cheerio.load(html);
    const title = $("title").text().trim() || url;

    const links = new Set<string>();


    $("a[href]").each((_, element) => {
        const href = $(element).attr("href");

        if (!href) return;

        try {
            const absoluteUrl = new URL(href, url);

            let targetUrl = absoluteUrl;

            // Handle documentation routes stored in URL fragments.
            if (absoluteUrl.hash.startsWith("#/docs/")) {
                targetUrl = new URL(
                    absoluteUrl.hash.slice(1),
                    absoluteUrl.origin
                );
            }

            targetUrl.hash = "";
            targetUrl.search = "";

            const normalizedUrl = targetUrl.href.replace(/\/$/, "");

            if (isAllowedUrl(normalizedUrl)) {
                links.add(normalizedUrl);
            }
        } catch {
            // Ignore invalid URLs.
        }
    });

    const selectors = [
        "main", "article", "#tsd-content", ".tsd-page-content"
    ];

    let content: cheerio.Cheerio<AnyNode> = $("body").first().clone();

    for (const selector of selectors) {
        const candidate = $(selector).first();
        if (candidate.length > 0) {
            content = candidate.clone();
            break;
        }
    }

    content.find("script, style, noscript, iframe, header, footer, nav").remove();

    content.find("h1, h2, h3, h4, h5, h6, p, pre, ul, ol, li, table, tr, blockquote, section").each((_, element) => {
        $(element).prepend("\n");
    });

    const text = content.text().split("\n").map(line => line.trim()).filter(line => line.length > 0).join("\n");

    return {
        url,
        title,
        content: text,
        links: Array.from(links)
    };
}

async function crawl() {
    browser = await chromium.launch({
        headless: true
    });

    try {
        const visited = new Set<string>();
        const queue = new Set<string>([START_URL]);
        const pages: CrawlResult[] = [];

        console.log("Starting Discord.js documentation crawl...");
        console.log(`Starting URL: ${START_URL}`);

        async function worker() {
            while (queue.size > 0 && visited.size < MAX_PAGES) {
                const url = queue.values().next().value;

                if (!url) break;

                queue.delete(url);

                if (visited.has(url)) continue;
                visited.add(url);

                await limit(async () => {
                    try {
                        console.log(`[${visited.size}/${MAX_PAGES}] Fetching: ${url}`);

                        const html = await fetchPage(url);
                        const page = extractPage(url, html);

                        console.log("Discovered links:", page.links.length);
                        console.log(page.links.slice(0, 10));

                        pages.push(page);

                        for (const link of page.links) {
                            if (!visited.has(link)) {
                                queue.add(link);
                            }
                        }

                        console.log(
                            `  Extracted ${page.content.length} characters | ` +
                            `${page.links.length} links found | ` + `queue size: ${queue.size}`
                        );
                    } catch (error) {
                        console.error(`Error fetching ${url}:`, error);
                    }
                });
            }
        }

        await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

        const outputPath = path.join(process.cwd(), "discord_docs.json");

        await fs.writeFile(
            outputPath,
            JSON.stringify(pages, null, 2),
            "utf-8"
        );

        console.log(`Crawl completed. ${pages.length} pages saved to ${outputPath}`);

        console.log(
            `Total characters: ${pages.reduce(
                (sum, page) => sum + page.content.length,
                0
            )}`
        );
    } finally {
        await browser.close();
    }
}

crawl().catch(console.error);