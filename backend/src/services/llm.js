import OpenAI from "openai";
import { config } from "../config/env.js";

const openai = new OpenAI({
    apiKey: config.llm.apiKey,
    baseURL: config.llm.baseURL,
});

/**
 * Send a prompt to the LLM and return the parsed JSON response.
 * @param {string} systemPrompt - System-level instruction
 * @param {string} userPrompt - User code/content
 * @returns {Promise<object>} Parsed JSON from the LLM
 */
export async function queryLLM(systemPrompt, userPrompt) {
    const response = await openai.chat.completions.create({
        model: config.llm.model,
        temperature: 0.2,
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
        ],
    });

    const text = response.choices[0]?.message?.content ?? "";

    // Extract JSON from markdown code fences if present
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const jsonStr = jsonMatch ? jsonMatch[1].trim() : text.trim();

    return JSON.parse(jsonStr);
}

/**
 * Send a chat message to the LLM and return the text response.
 * Supports conversation history for multi-turn chats.
 * @param {string} systemPrompt - System-level instruction
 * @param {Array<{role: string, content: string}>} messages - Chat history
 * @returns {Promise<string>} Text response from the LLM
 */
export async function chatWithLLM(systemPrompt, messages) {
    const response = await openai.chat.completions.create({
        model: config.llm.model,
        temperature: 0.7,
        messages: [
            { role: "system", content: systemPrompt },
            ...messages,
        ],
    });

    return response.choices[0]?.message?.content ?? "";
}
