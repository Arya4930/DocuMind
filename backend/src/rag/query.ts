import { searchDocumentation } from "./retriever";
import { generateAnswer } from "./generator";

export async function askDocumentation(question: string) {
    const results = await searchDocumentation(question, 5);

    const context = results
        .map((result, index) =>
            `[Source ${index + 1}: ${result.title}]
URL: ${result.sourceUrl}

${result.text}`
        )
        .join("\n\n");

    const answer = await generateAnswer(question, context);

    return {
        answer,
        sources: results.map((result) => ({
            title: result.title,
            url: result.sourceUrl,
            distance: result._distance,
        })),
    };
}