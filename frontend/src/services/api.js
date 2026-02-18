import axios from "axios";

const api = axios.create({
    baseURL: "/api",
    headers: { "Content-Type": "application/json" },
    timeout: 60000,
});

export const optimizeCode = (code) => api.post("/optimize", { code });
export const fixCode = (code) => api.post("/fix", { code });
export const explainCode = (code) => api.post("/explain", { code });
export const improveCode = (code) => api.post("/improve", { code });

// Chat with AI - message is required, history is optional array of {role, content}
export const chatWithAI = (message, history = []) =>
    api.post("/chat", { message, history });

// Generate code - message is the description, language is optional
export const generateCode = (message, language = null) =>
    api.post("/generate", { message, language });
