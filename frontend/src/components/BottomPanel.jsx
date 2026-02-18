import { useState, useRef, useEffect, useCallback } from "react";
import {
    Terminal,
    X,
    ChevronUp,
    ChevronDown,
    Play,
    Trash2,
    Bug,
    AlertCircle,
    CheckCircle2,
    Info,
    Maximize2,
    Minimize2
} from "lucide-react";

export default function BottomPanel({ isOpen, onToggle, files, onRun, output, isRunning, onClear }) {
    const [activeTab, setActiveTab] = useState("terminal"); // "terminal", "output", "problems"
    const [terminalHistory, setTerminalHistory] = useState([]);
    const [terminalInput, setTerminalInput] = useState("");
    const [height, setHeight] = useState(250);
    const [isResizing, setIsResizing] = useState(false);
    const terminalRef = useRef(null);
    const panelRef = useRef(null);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [terminalHistory]);

    // Handle resize
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isResizing) return;
            const newHeight = window.innerHeight - e.clientY;
            if (newHeight > 100 && newHeight < 600) {
                setHeight(newHeight);
            }
        };

        const handleMouseUp = () => {
            setIsResizing(false);
        };

        if (isResizing) {
            document.addEventListener("mousemove", handleMouseMove);
            document.addEventListener("mouseup", handleMouseUp);
            document.body.style.cursor = "ns-resize";
            document.body.style.userSelect = "none";
        }

        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
        };
    }, [isResizing]);

    const handleRun = useCallback(() => {
        if (onRun) onRun();
    }, [onRun]);

    const handleTerminalSubmit = (e) => {
        e.preventDefault();
        if (!terminalInput.trim()) return;

        const input = terminalInput;
        setTerminalInput("");
        setTerminalHistory(prev => [...prev, { type: "input", content: input }]);

        const jsCode = files["script.js"]?.content || "";
        const logs = [];
        const mockConsole = {
            log: (...args) => logs.push({ type: "log", content: args.map(String).join(" ") }),
            error: (...args) => logs.push({ type: "error", content: args.map(String).join(" ") }),
            warn: (...args) => logs.push({ type: "warn", content: args.map(String).join(" ") }),
            info: (...args) => logs.push({ type: "info", content: args.map(String).join(" ") }),
        };

        try {
            if (jsCode.trim()) {
                const fn = new Function("console", jsCode);
                fn(mockConsole);
            }

            if (input === "clear") {
                setTerminalHistory([]);
                if (onClear) onClear();
            } else if (input === "run") {
                handleRun();
                setTerminalHistory(prev => [...prev, { type: "info", content: "Running code..." }]);
            } else if (input === "help") {
                setTerminalHistory(prev => [...prev, { type: "info", content: "Commands: clear, run, help" }]);
            } else {
                try {
                    const result = eval(input);
                    if (result !== undefined) {
                        setTerminalHistory(prev => [...prev, { type: "output", content: String(result) }]);
                    }
                } catch (e) {
                    setTerminalHistory(prev => [...prev, { type: "error", content: e.message }]);
                }
            }

            if (logs.length > 0) {
                setTerminalHistory(prev => [...prev, ...logs]);
            }
        } catch (err) {
            setTerminalHistory(prev => [...prev, { type: "error", content: err.message }]);
        }
    };

    useEffect(() => {
        if (output) {
            const lines = output.split("\n").map(line => {
                if (line.startsWith("[ERROR]")) return { type: "error", content: line };
                if (line.startsWith("[WARN]")) return { type: "warn", content: line };
                if (line.startsWith("[INFO]")) return { type: "info", content: line };
                return { type: "log", content: line };
            });
            setTerminalHistory(prev => [...prev, ...lines]);
        }
    }, [output]);

    const TabButton = ({ id, icon: Icon, label, count }) => (
        <button
            type="button"
            onClick={() => setActiveTab(id)}
            style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 16px",
                background: activeTab === id ? "var(--bg-primary)" : "transparent",
                border: "none",
                borderBottom: activeTab === id ? "2px solid var(--accent-blue)" : "2px solid transparent",
                color: activeTab === id ? "var(--text-primary)" : "var(--text-muted)",
                fontSize: "12px",
                fontWeight: 500,
                cursor: "pointer",
                transition: "all 0.15s ease",
            }}
        >
            <Icon size={14} />
            <span>{label}</span>
            {count > 0 && (
                <span style={{
                    background: "var(--accent-red)",
                    color: "white",
                    padding: "2px 6px",
                    borderRadius: "10px",
                    fontSize: "10px",
                    fontWeight: 600,
                }}>
                    {count}
                </span>
            )}
        </button>
    );

    if (!isOpen) {
        return (
            <div
                onClick={onToggle}
                style={{
                    position: "fixed",
                    bottom: "28px",
                    left: 0,
                    right: 0,
                    height: "8px",
                    background: "var(--bg-secondary)",
                    borderTop: "1px solid var(--border-color)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 50,
                }}
            >
                <div style={{
                    width: "40px",
                    height: "3px",
                    background: "var(--border-color)",
                    borderRadius: "2px",
                }} />
            </div>
        );
    }

    return (
        <div
            ref={panelRef}
            style={{
                position: "fixed",
                bottom: "28px",
                left: 0,
                right: 0,
                height: `${height}px`,
                background: "var(--bg-primary)",
                borderTop: "1px solid var(--border-color)",
                display: "flex",
                flexDirection: "column",
                zIndex: 50,
                boxShadow: "0 -4px 20px rgba(0,0,0,0.3)",
            }}
        >
            {/* Resize Handle */}
            <div
                onMouseDown={() => setIsResizing(true)}
                style={{
                    height: "6px",
                    cursor: "ns-resize",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "var(--bg-secondary)",
                }}
            >
                <div style={{
                    width: "40px",
                    height: "3px",
                    background: isResizing ? "var(--accent-blue)" : "var(--border-color)",
                    borderRadius: "2px",
                    transition: "background 0.15s",
                }} />
            </div>

            {/* Panel Header */}
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "var(--bg-secondary)",
                borderBottom: "1px solid var(--border-color)",
                paddingLeft: "8px",
            }}>
                <div style={{ display: "flex" }}>
                    <TabButton id="terminal" icon={Terminal} label="Terminal" />
                    <TabButton id="output" icon={Play} label="Output" />
                    <TabButton id="problems" icon={Bug} label="Problems" count={0} />
                </div>
                <div style={{ display: "flex", gap: "4px", paddingRight: "8px" }}>
                    <button
                        type="button"
                        onClick={() => setHeight(height === 250 ? 400 : 250)}
                        style={{
                            padding: "6px",
                            background: "transparent",
                            border: "none",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            borderRadius: "4px",
                        }}
                        title={height > 300 ? "Minimize" : "Maximize"}
                    >
                        {height > 300 ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                    </button>
                    <button
                        type="button"
                        onClick={onToggle}
                        style={{
                            padding: "6px",
                            background: "transparent",
                            border: "none",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            borderRadius: "4px",
                        }}
                        title="Close"
                    >
                        <X size={16} />
                    </button>
                </div>
            </div>

            {/* Panel Content */}
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                {activeTab === "terminal" && (
                    <div style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        background: "var(--terminal-bg)",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "13px",
                    }}>
                        {/* Terminal Toolbar */}
                        <div style={{
                            display: "flex",
                            gap: "8px",
                            padding: "8px 12px",
                            borderBottom: "1px solid var(--border-color)",
                            background: "var(--bg-secondary)",
                        }}>
                            <button
                                type="button"
                                onClick={handleRun}
                                disabled={isRunning}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "6px 12px",
                                    background: "var(--accent-green)",
                                    color: "var(--bg-primary)",
                                    border: "none",
                                    borderRadius: "6px",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                    cursor: isRunning ? "not-allowed" : "pointer",
                                    opacity: isRunning ? 0.6 : 1,
                                }}
                            >
                                <Play size={14} />
                                {isRunning ? "Running..." : "Run"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setTerminalHistory([]);
                                    if (onClear) onClear();
                                }}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "6px 12px",
                                    background: "var(--bg-tertiary)",
                                    color: "var(--text-secondary)",
                                    border: "1px solid var(--border-color)",
                                    borderRadius: "6px",
                                    fontSize: "12px",
                                    cursor: "pointer",
                                }}
                            >
                                <Trash2 size={14} />
                                Clear
                            </button>
                        </div>

                        {/* Terminal Output */}
                        <div
                            ref={terminalRef}
                            style={{
                                flex: 1,
                                overflow: "auto",
                                padding: "12px",
                                color: "var(--text-primary)",
                            }}
                        >
                            {terminalHistory.length === 0 && (
                                <div style={{ color: "var(--text-muted)", padding: "8px 0" }}>
                                    <div style={{ marginBottom: "8px", color: "var(--accent-green)", fontWeight: 600 }}>
                                        Tamah Terminal
                                    </div>
                                    <div style={{ marginBottom: "8px", fontSize: "12px" }}>
                                        Type JavaScript or use commands: run, clear, help
                                    </div>
                                </div>
                            )}
                            {terminalHistory.map((line, i) => (
                                <div key={i} style={{
                                    marginBottom: "4px",
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "8px",
                                }}>
                                    {line.type === "input" && (
                                        <>
                                            <span style={{ color: "var(--accent-green)", fontWeight: 600 }}>$</span>
                                            <span>{line.content}</span>
                                        </>
                                    )}
                                    {line.type === "error" && (
                                        <span style={{ color: "var(--accent-red)" }}>
                                            <AlertCircle size={14} style={{ display: "inline", marginRight: "6px" }} />
                                            {line.content}
                                        </span>
                                    )}
                                    {line.type === "warn" && (
                                        <span style={{ color: "var(--accent-yellow)" }}>
                                            {line.content}
                                        </span>
                                    )}
                                    {line.type === "info" && (
                                        <span style={{ color: "var(--accent-blue)" }}>
                                            <Info size={14} style={{ display: "inline", marginRight: "6px" }} />
                                            {line.content}
                                        </span>
                                    )}
                                    {line.type === "output" && (
                                        <span style={{ color: "var(--accent-cyan)" }}>
                                            <CheckCircle2 size={14} style={{ display: "inline", marginRight: "6px" }} />
                                            {line.content}
                                        </span>
                                    )}
                                    {line.type === "log" && <span>{line.content}</span>}
                                </div>
                            ))}
                        </div>

                        {/* Terminal Input */}
                        <form onSubmit={handleTerminalSubmit} style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "10px 12px",
                            borderTop: "1px solid var(--border-color)",
                            background: "rgba(0,0,0,0.2)",
                        }}>
                            <span style={{ color: "var(--accent-green)", fontWeight: 600 }}>$</span>
                            <input
                                type="text"
                                value={terminalInput}
                                onChange={(e) => setTerminalInput(e.target.value)}
                                placeholder="Type command or JavaScript..."
                                style={{
                                    flex: 1,
                                    background: "transparent",
                                    border: "none",
                                    color: "var(--text-primary)",
                                    fontFamily: "inherit",
                                    fontSize: "inherit",
                                    outline: "none",
                                }}
                                autoFocus
                            />
                        </form>
                    </div>
                )}

                {activeTab === "output" && (
                    <div style={{
                        flex: 1,
                        padding: "16px",
                        color: "var(--text-secondary)",
                        fontSize: "13px",
                    }}>
                        <div style={{ marginBottom: "12px", fontWeight: 600 }}>
                            Code Execution Output
                        </div>
                        {output ? (
                            <pre style={{
                                background: "var(--bg-secondary)",
                                padding: "12px",
                                borderRadius: "8px",
                                overflow: "auto",
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: "12px",
                                lineHeight: 1.6,
                            }}>
                                {output}
                            </pre>
                        ) : (
                            <div style={{ color: "var(--text-muted)" }}>
                                Run your code to see output here
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "problems" && (
                    <div style={{
                        flex: 1,
                        padding: "16px",
                        color: "var(--text-secondary)",
                    }}>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            color: "var(--text-muted)"
                        }}>
                            <CheckCircle2 size={16} />
                            <span>No problems detected</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
