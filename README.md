
# TAMAH.AI – Intelligent Code Review & Optimization Platform

TAMAH.AI is a high-performance, browser-based IDE powered by **Gemini 3 Pro**. It provides real-time code analysis, optimization, and generation directly in your browser.

## 🚀 Quick Start (Local)

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- A [Google Gemini API Key](https://aistudio.google.com/app/apikey)

### 2. Setup
```bash
# 1. Clone or download the project
# 2. Install dependencies
npm install

# 3. Set your API Key
# Create a .env file and add:
VITE_GEMINI_API_KEY=your_api_key_here
```

### 3. Run
```bash
npm run dev
```

## 🛠 Features
- **Intelligent Analysis**: Review, Bug Detection, Optimization, and Security checks using Gemini 3 Pro.
- **AI Code Generation**: Prompt-based code creation via the "AI Generate" command bar.
- **Tabbed Workspace**: Manage multiple files with a VS Code-like interface.
- **Live Runtimes**: 
  - **Python**: Full execution via Pyodide.
  - **JavaScript**: Local browser-based execution.
  - **HTML/CSS**: Live side-by-side preview.
- **Diff Editor**: Side-by-side comparison for AI-suggested rewrites.

## 🏗 Architecture
TAMAH.AI uses a serverless-forward architecture:
- **Frontend**: React 18 + TypeScript.
- **Editor**: Monaco Editor (VS Code core).
- **Styling**: Tailwind CSS (Dark Theme).
- **Intelligence**: Direct integration with `@google/genai` using structured response schemas for deterministic output.
- **Sandboxing**: Pyodide for secure, client-side Python execution.

## 📝 License
MIT
