import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from root Tamah folder (parent of backend)
dotenv.config({ path: resolve(__dirname, "../../../.env") });

export const config = {
    port: process.env.PORT || 3001,
    llm: {
        apiKey: process.env.LLM_API_KEY,
        baseURL: process.env.LLM_BASE_URL || "https://api.openai.com/v1",
        model: process.env.LLM_MODEL || "gpt-4o-mini",
    },
};
