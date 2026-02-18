import { Router } from "express";
import { queryLLM, chatWithLLM } from "../services/llm.js";
import {
    OPTIMIZE_PROMPT,
    FIX_PROMPT,
    EXPLAIN_PROMPT,
    IMPROVE_PROMPT,
    CHAT_SYSTEM_PROMPT,
    CODE_GEN_PROMPT,
} from "../prompts/index.js";

const router = Router();

/**
 * Validate that request body contains code.
 */
function validateCode(req, res, next) {
    const { code } = req.body;
    if (!code || typeof code !== "string" || code.trim().length === 0) {
        return res.status(400).json({ error: "Request body must include a non-empty 'code' string." });
    }
    next();
}

/**
 * Validate that request body contains a message.
 */
function validateMessage(req, res, next) {
    const { message } = req.body;
    if (!message || typeof message !== "string" || message.trim().length === 0) {
        return res.status(400).json({ error: "Request body must include a non-empty 'message' string." });
    }
    next();
}

// POST /api/optimize
router.post("/optimize", validateCode, async (req, res) => {
    try {
        const result = await queryLLM(OPTIMIZE_PROMPT, req.body.code);
        res.json(result);
    } catch (err) {
        console.error("[/optimize]", err.message);
        res.status(500).json({ error: "Failed to optimize code.", details: err.message });
    }
});

// POST /api/fix
router.post("/fix", validateCode, async (req, res) => {
    try {
        const result = await queryLLM(FIX_PROMPT, req.body.code);
        res.json(result);
    } catch (err) {
        console.error("[/fix]", err.message);
        res.status(500).json({ error: "Failed to fix code.", details: err.message });
    }
});

// POST /api/explain
router.post("/explain", validateCode, async (req, res) => {
    try {
        const result = await queryLLM(EXPLAIN_PROMPT, req.body.code);
        res.json(result);
    } catch (err) {
        console.error("[/explain]", err.message);
        res.status(500).json({ error: "Failed to explain code.", details: err.message });
    }
});

// POST /api/improve
router.post("/improve", validateCode, async (req, res) => {
    try {
        const result = await queryLLM(IMPROVE_PROMPT, req.body.code);
        res.json(result);
    } catch (err) {
        console.error("[/improve]", err.message);
        res.status(500).json({ error: "Failed to improve code.", details: err.message });
    }
});

// POST /api/chat - Chat with AI about code/programming
router.post("/chat", validateMessage, async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        // Build messages array from history
        const messages = history.map(msg => ({
            role: msg.role,
            content: msg.content,
        }));

        // Add current message
        messages.push({ role: "user", content: message });

        const response = await chatWithLLM(CHAT_SYSTEM_PROMPT, messages);
        res.json({ response });
    } catch (err) {
        console.error("[/chat]", err.message);
        res.status(500).json({ error: "Failed to process chat.", details: err.message });
    }
});

// POST /api/generate - Generate code in any language
router.post("/generate", validateMessage, async (req, res) => {
    try {
        const { message, language } = req.body;
        const prompt = language
            ? `${CODE_GEN_PROMPT}\n\nTarget language: ${language}\n\nUser request: ${message}`
            : `${CODE_GEN_PROMPT}\n\nUser request: ${message}`;

        const result = await queryLLM(CODE_GEN_PROMPT, message);
        res.json(result);
    } catch (err) {
        console.error("[/generate]", err.message);
        res.status(500).json({ error: "Failed to generate code.", details: err.message });
    }
});

export default router;
