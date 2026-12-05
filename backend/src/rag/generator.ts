import ollama from "ollama";

const GENERATION_MODEL = "qwen2.5:3b";

export async function generateAnswer(prompt: string, context: string): Promise<string> {
    const response = await ollama.chat({
        model: GENERATION_MODEL,
        messages: [
            {
                role: "system",
                content: `You are a documentation assistant.
Answer questions using ONLY the provided documentation context.
If the answer cannot be found in the context, say so.
Do not invent APIs, methods, parameters, or examples.`
            },
            {
                role: "user",
                content: `Documentation context:

${context}

Question:
${prompt}

Provide a clear and technically accurate answer.`
            }
        ],
        stream: false
    })

    return response.message.content;
}