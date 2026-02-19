
import { AnalysisType, AnalysisResult, Language } from "../types";

const SYSTEM_PROMPTS = {
  [AnalysisType.REVIEW]: "You are a senior code reviewer. Focus ONLY on code style, naming conventions, architectural patterns, and maintainability. Do not focus on bugs or security unless they are stylistic.",
  [AnalysisType.BUGS]: "You are a professional QA engineer. Focus ONLY on finding logic errors, edge cases, potential crashes, and syntax bugs. Provide specific line numbers for every bug found.",
  [AnalysisType.OPTIMIZE]: "You are a performance engineer. Focus ONLY on time/space complexity and resource usage. Identify bottlenecks and provide specific optimizations for speed and memory.",
  [AnalysisType.REWRITE]: "You are a refactoring expert. Rewrite the entire code block to be modern, cleaner, and more efficient. ALWAYS provide the full refactored code in the 'improvedCode' field.",
  [AnalysisType.SECURITY]: "You are a white-hat security researcher. Focus ONLY on security vulnerabilities like SQLi, XSS, hardcoded credentials, and insecure data handling.",
  [AnalysisType.GENERATE]: "You are an expert full-stack developer. Generate complete, high-quality, documented code based on the user's prompt. Provide a summary of what was generated."
};


export const analyzeCode = async (
  code: string,
  language: Language,
  type: AnalysisType,
  prompt?: string
): Promise<AnalysisResult> => {
  const startTime = Date.now();
  try {
    const apiKey = import.meta.env.VITE_LLM_API_KEY;
    const baseUrl = import.meta.env.VITE_LLM_BASE_URL;
    const model = import.meta.env.VITE_LLM_MODEL;

    if (!apiKey || !baseUrl || !model) {
      throw new Error("LLM not configured. Please set VITE_LLM_API_KEY, VITE_LLM_BASE_URL, and VITE_LLM_MODEL in .env.local");
    }

    let content = `Language: ${language}\n\nCode Context:\n\`\`\`${language}\n${code}\n\`\`\``;
    if (type === AnalysisType.GENERATE && prompt) {
      content = `User Request: ${prompt}\n\nContext Language: ${language}\n\nExisting Code (if applicable):\n\`\`\`${language}\n${code}\n\`\`\``;
    }

    const systemPrompt = `${SYSTEM_PROMPTS[type]}\n\nRespond ONLY with valid JSON. No markdown, no explanation. Format: {"summary": "text", "issues": [{"line": 1, "severity": "high|medium|low", "title": "text", "description": "text", "suggestion": "text"}], "improvedCode": "code if applicable"}`;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "Tamah Code Assistant"
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: content }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`API error (${response.status}): ${errorData}`);
    }

    const data = await response.json();
    const responseText = data.choices?.[0]?.message?.content || "{}";

    let jsonResponse;
    try {
      jsonResponse = JSON.parse(responseText);
    } catch {
      jsonResponse = { summary: responseText, issues: [] };
    }

    return {
      status: 'success',
      type: type,
      summary: jsonResponse.summary || "Analysis completed.",
      issues: jsonResponse.issues || [],
      improvedCode: jsonResponse.improvedCode,
      executionTimeMs: Date.now() - startTime
    };
  } catch (error) {
    console.error("LLM API error:", error);

    let errorMessage = "Analysis failed. Please check your connection and API key.";

    if (error instanceof Error) {
      const errorStr = error.message;
      if (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED') || errorStr.includes('quota')) {
        errorMessage = "API rate limit exceeded. Please wait a moment and try again.";
      } else if (errorStr.includes('API error')) {
        errorMessage = "API error. Please check your API key and try again.";
      } else {
        errorMessage = error.message;
      }
    }

    return {
      status: 'error',
      type: type,
      summary: errorMessage,
      issues: [],
      executionTimeMs: Date.now() - startTime
    };
  }
};
