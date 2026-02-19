
# TAMAH.AI Architecture

## 1. High-Level Overview
TAMAH.AI is built as a modern, client-side heavy SPA (Single Page Application) that leverages the Gemini 3 Pro model directly for advanced code reasoning. This architecture eliminates the need for a separate backend for an MVP, reducing latency and deployment complexity while maintaining a clean separation of concerns.

## 2. Structure
- **Frontend (React + TS):** Handles UI, state management, and the Monaco Editor integration.
- **Service Layer (Gemini SDK):** Encapsulates the logic for different analysis types (Review, Optimization, Security, etc.) using structured JSON schemas.
- **State Management:** React Hooks manage the code buffers, analysis results, and UI transitions.

## 3. API Design (Simulated/Service)
The application logic is partitioned into distinct service functions that map to the requested endpoints:
- `analyzeReview`: Style, patterns, and best practices.
- `analyzeBugs`: Logic errors and edge cases.
- `analyzeOptimize`: Complexity and performance.
- `analyzeSecurity`: Vulnerability detection.
- `analyzeRewrite`: Refactoring and modernization.

## 4. Request-Response Flow
1. User enters code in Monaco.
2. User triggers an action (e.g., "Optimize").
3. Service layer constructs a specialized system prompt and JSON schema.
4. Gemini 3 Pro processes the code and returns a structured JSON response.
5. UI updates to display results in the side panel or Diff Editor.
