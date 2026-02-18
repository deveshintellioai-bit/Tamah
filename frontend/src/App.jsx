import { useState, useCallback } from "react";
import { ResizablePanelGroup, ResizablePanel, PanelResizeHandle } from "./components/ResizablePanel.jsx";
import FileExplorer, { DEFAULT_FILES } from "./components/FileExplorer.jsx";
import EditorPanel from "./components/EditorPanel.jsx";
import ChatPanel from "./components/ChatPanel.jsx";
import RightPanel from "./components/RightPanel.jsx";
import BottomPanel from "./components/BottomPanel.jsx";
import { optimizeCode, fixCode, explainCode, improveCode } from "./services/api.js";
import DiffViewer from "./components/DiffViewer.jsx";
import Scoreboard from "./components/Scoreboard.jsx";

export default function App() {
    // Panel sizes state
    const [leftPanelSize, setLeftPanelSize] = useState(15);
    const [rightPanelSize, setRightPanelSize] = useState(30);

    // File State
    const [files, setFiles] = useState(DEFAULT_FILES);
    const [activeFile, setActiveFile] = useState("script.js");

    // Console State
    const [output, setOutput] = useState("");
    const [isRunning, setIsRunning] = useState(false);

    // Bottom Panel State
    const [showBottomPanel, setShowBottomPanel] = useState(false);

    // AI State
    const [loading, setLoading] = useState(null);
    const [aiResult, setAiResult] = useState(null);
    const [pendingCode, setPendingCode] = useState(null);
    const [showDiff, setShowDiff] = useState(false);

    // Run Code
    const runCode = useCallback(() => {
        setIsRunning(true);
        setOutput("");
        setShowBottomPanel(true);

        const jsCode = files["script.js"]?.content || "";
        const logs = [];
        const mockConsole = {
            log: (...args) => logs.push(args.map(String).join(" ")),
            error: (...args) => logs.push("[ERROR] " + args.map(String).join(" ")),
            warn: (...args) => logs.push("[WARN] " + args.map(String).join(" ")),
            info: (...args) => logs.push("[INFO] " + args.map(String).join(" ")),
        };

        try {
            const fn = new Function("console", jsCode);
            fn(mockConsole);
            setOutput(logs.join("\n") || "✓ Code executed successfully");
        } catch (err) {
            setOutput(`[ERROR] ${err.name}: ${err.message}`);
        } finally {
            setIsRunning(false);
        }
    }, [files]);

    // Clear Console
    const handleClear = useCallback(() => {
        setOutput("");
    }, []);

    // Insert Code from Chat
    const handleInsertCode = useCallback((code, language) => {
        const lang = (language || "javascript").toLowerCase();
        let targetFile = "script.js";

        if (lang === "html" || lang === "htm") targetFile = "index.html";
        else if (lang === "css") targetFile = "style.css";

        if (!files[targetFile]) {
            setFiles((prev) => ({
                ...prev,
                [targetFile]: {
                    language: lang === "html" || lang === "htm" ? "html" : lang === "css" ? "css" : "javascript",
                    content: code,
                },
            }));
        } else {
            setFiles((prev) => ({
                ...prev,
                [targetFile]: {
                    ...prev[targetFile],
                    content: code,
                },
            }));
        }
        setActiveFile(targetFile);
    }, [files]);

    // AI Actions
    const handleAIAction = useCallback(async (action, apiCall, actionName) => {
        const jsCode = files["script.js"]?.content || "";
        if (!jsCode.trim()) {
            setAiResult({ error: "No JavaScript code to process" });
            return;
        }

        setLoading(action);
        setAiResult(null);
        setPendingCode(null);
        setShowDiff(false);

        try {
            const res = await apiCall(jsCode);
            const data = res.data;
            setAiResult(data);

            let responseContent = "";

            if (action === "explain") {
                responseContent = data.explanation || "Here's what the code does:\n\n" + (data.explanation || "No explanation available.");
            } else if (action === "optimize") {
                responseContent = "**Optimization Suggestions:**\n\n";
                if (data.changes && data.changes.length > 0) {
                    data.changes.forEach((change, i) => {
                        responseContent += `${i + 1}. ${change}\n`;
                    });
                }
                responseContent += "\n**Optimized Code:**\n```javascript\n" + (data.optimizedCode || jsCode) + "\n```";
            } else if (action === "fix") {
                responseContent = "**Bug Fixes:**\n\n";
                if (data.bugs && data.bugs.length > 0) {
                    data.bugs.forEach((bug, i) => {
                        responseContent += `${i + 1}. ${bug}\n`;
                    });
                }
                responseContent += "\n**Fixed Code:**\n```javascript\n" + (data.fixedCode || jsCode) + "\n```";
            } else if (action === "improve") {
                responseContent = "**Improvements:**\n\n";
                if (data.improvements && data.improvements.length > 0) {
                    data.improvements.forEach((imp, i) => {
                        responseContent += `${i + 1}. ${imp}\n`;
                    });
                }
                responseContent += "\n**Improved Code:**\n```javascript\n" + (data.improvedCode || jsCode) + "\n```";
            }

            const newCode = data.optimizedCode || data.fixedCode || data.improvedCode;
            if (newCode && newCode !== jsCode) {
                setPendingCode({ original: jsCode, modified: newCode });
                setShowDiff(true);
            }
        } catch (err) {
            setAiResult({ error: err.response?.data?.error || err.message });
        } finally {
            setLoading(null);
        }
    }, [files]);

    const handleOptimize = () => handleAIAction("optimize", optimizeCode, "Optimizing code...");
    const handleFix = () => handleAIAction("fix", fixCode, "Finding and fixing bugs...");
    const handleExplain = () => handleAIAction("explain", explainCode, "Explaining code...");
    const handleImprove = () => handleAIAction("improve", improveCode, "Improving code...");

    // Apply AI Changes
    const handleApplyCode = useCallback((newCode) => {
        setFiles((prev) => ({
            ...prev,
            "script.js": { ...prev["script.js"], content: newCode },
        }));
        setPendingCode(null);
        setShowDiff(false);
    }, []);

    const handleDiscardCode = useCallback(() => {
        setPendingCode(null);
        setShowDiff(false);
    }, []);

    // Calculate center panel size
    const centerPanelSize = 100 - leftPanelSize - rightPanelSize;

    return (
        <div className="h-screen flex flex-col overflow-hidden" style={{ background: "var(--bg-primary)" }}>
            {/* Header */}
            <header style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 20px",
                height: "48px",
                background: "var(--bg-secondary)",
                borderBottom: "1px solid var(--border-color)",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 8px rgba(137, 180, 250, 0.3)",
                    }}>
                        <span style={{ color: "white", fontWeight: "bold", fontSize: "16px" }}>T</span>
                    </div>
                    <span style={{ fontWeight: 600, fontSize: "16px", color: "var(--text-primary)" }}>Tamah</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    {aiResult?.score && <Scoreboard score={aiResult.score} />}
                    <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>AI-Powered Code Editor</span>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-hidden" style={{ position: "relative" }}>
                <ResizablePanelGroup direction="horizontal">
                    {/* File Explorer */}
                    <ResizablePanel
                        defaultSize={leftPanelSize}
                        minSize={10}
                        maxSize={35}
                        onResize={setLeftPanelSize}
                        style={{ background: "var(--bg-secondary)" }}
                    >
                        <FileExplorer
                            files={files}
                            setFiles={setFiles}
                            activeFile={activeFile}
                            setActiveFile={setActiveFile}
                        />
                    </ResizablePanel>

                    <PanelResizeHandle direction="horizontal" />

                    {/* Editor */}
                    <ResizablePanel
                        defaultSize={centerPanelSize}
                        minSize={25}
                        style={{ flex: `1 1 ${centerPanelSize}%` }}
                    >
                        <EditorPanel
                            files={files}
                            setFiles={setFiles}
                            activeFile={activeFile}
                            setActiveFile={setActiveFile}
                            onOptimize={handleOptimize}
                            onFix={handleFix}
                            onExplain={handleExplain}
                            onImprove={handleImprove}
                            loading={loading}
                            onRun={runCode}
                            isRunning={isRunning}
                        />
                    </ResizablePanel>

                    <PanelResizeHandle direction="horizontal" />

                    {/* Right Panel - Chat Only */}
                    <ResizablePanel
                        defaultSize={rightPanelSize}
                        minSize={20}
                        maxSize={50}
                        onResize={setRightPanelSize}
                        style={{ background: "var(--bg-secondary)" }}
                    >
                        <ChatPanel
                            onInsertCode={handleInsertCode}
                            onOptimize={handleOptimize}
                            onFix={handleFix}
                            onExplain={handleExplain}
                            onImprove={handleImprove}
                            loading={loading}
                        />
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>

            {/* VSCode-style Bottom Panel */}
            <BottomPanel
                isOpen={showBottomPanel}
                onToggle={() => setShowBottomPanel(!showBottomPanel)}
                files={files}
                onRun={runCode}
                output={output}
                isRunning={isRunning}
                onClear={handleClear}
            />

            {/* Status Bar */}
            <div className="status-bar" style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 16px",
                height: "28px",
                background: "var(--accent-blue)",
                color: "var(--bg-primary)",
                fontSize: "11px",
                fontWeight: 500,
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <span>{files[activeFile]?.language || "plaintext"}</span>
                    <span>UTF-8</span>
                    <span>{Object.keys(files).length} files</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <button
                        onClick={() => setShowBottomPanel(!showBottomPanel)}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: "var(--bg-primary)",
                            cursor: "pointer",
                            fontSize: "11px",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            fontWeight: showBottomPanel ? 700 : 500,
                        }}
                    >
                        Terminal {showBottomPanel ? "▼" : "▲"}
                    </button>
                    <span>Tamah AI</span>
                </div>
            </div>

            {/* Diff Modal */}
            {showDiff && pendingCode && (
                <div className="modal-overlay">
                    <div className="modal" style={{ maxWidth: "900px" }}>
                        <DiffViewer
                            original={pendingCode.original}
                            modified={pendingCode.modified}
                            onApply={handleApplyCode}
                            onDiscard={handleDiscardCode}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
