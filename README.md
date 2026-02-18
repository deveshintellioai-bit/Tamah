# 🧠 Tamah — AI Code Editor

A browser-based JavaScript code editor powered by AI. Write code with Monaco Editor, run it safely in the browser, and use AI to optimize, fix bugs, explain, and improve your code.

## 📁 Folder Structure

```
Tamah/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js          # Environment configuration
│   │   ├── prompts/
│   │   │   └── index.js        # LLM prompt templates
│   │   ├── routes/
│   │   │   └── ai.js           # POST /optimize, /fix, /explain, /improve
│   │   ├── services/
│   │   │   └── llm.js          # OpenAI-compatible LLM client
│   │   └── index.js            # Express server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIPanel.jsx     # AI action buttons + results display
│   │   │   ├── CodeEditor.jsx  # Monaco Editor wrapper
│   │   │   ├── DiffViewer.jsx  # Side-by-side diff preview
│   │   │   ├── OutputConsole.jsx # Console output panel
│   │   │   └── Scoreboard.jsx  # Code quality score bars
│   │   ├── services/
│   │   │   └── api.js          # Axios API client
│   │   ├── App.jsx             # Main layout
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Tailwind + custom styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key (or any OpenAI-compatible API)

### 1. Environment Setup

```bash
# From the root Tamah folder
cp .env.example .env
# Edit .env and add your LLM_API_KEY
```

### 2. Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend runs on `http://localhost:3001`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to the backend.

### 4. Open in Browser

Navigate to `http://localhost:5173`

## 🔌 API Endpoints

All endpoints accept `POST` requests:

| Endpoint        | Description                          | Request Body                          | Response Keys                          |
|-----------------|--------------------------------------|---------------------------------------|----------------------------------------|
| `/api/optimize` | Optimize code for performance        | `{ code }`                            | `optimizedCode`, `changes`, `score`    |
| `/api/fix`      | Find and fix bugs                    | `{ code }`                            | `fixedCode`, `bugs`, `score`           |
| `/api/explain`  | Explain what the code does           | `{ code }`                            | `explanation`, `sections`, `score`     |
| `/api/improve`  | Holistic code improvement            | `{ code }`                            | `improvedCode`, `improvements`, `score`|
| `/api/chat`     | Chat with AI about programming       | `{ message, history? }`               | `response`                             |
| `/api/generate` | Generate code in any language        | `{ message, language? }`              | `code`, `language`, `explanation`, `usage` |

### Score Object

```json
{
  "performance": 85,
  "security": 90,
  "cleanliness": 78
}
```

## 🎨 Features

- **Monaco Editor** — Full VS Code editing experience in the browser
- **▶ Run Button** — Execute JavaScript safely using sandboxed `Function` constructor
- **🛠️ AI Tools Panel**:
  - ⚡ Optimize — Improve code performance
  - 🐛 Fix Bugs — Find and fix issues
  - 📖 Explain — Get detailed explanations
  - ✨ Improve Entire File — Holistic improvements
- **💬 AI Chat** — Ask questions about programming, get help with code
- **✨ Code Generator** — Generate code in 18+ programming languages:
  - JavaScript/TypeScript, Python, Java, C/C++, C#
  - Go, Rust, PHP, Ruby, Swift, Kotlin
  - SQL, HTML, CSS, Bash/Shell
- **Diff Preview** — Review AI changes before applying them
- **Code Quality Score** — Performance, security, and cleanliness rated out of 100
- **Dark UI** — Clean, modern dark theme with Tailwind CSS

## ⚙️ Environment Variables

| Variable       | Description                              | Default                    |
|----------------|------------------------------------------|----------------------------|
| `PORT`         | Backend server port                      | `3001`                     |
| `LLM_API_KEY`  | API key for the LLM provider             | (required)                 |
| `LLM_BASE_URL` | Base URL for OpenAI-compatible API       | `https://api.openai.com/v1`|
| `LLM_MODEL`    | Model name to use                        | `gpt-4o-mini`              |
