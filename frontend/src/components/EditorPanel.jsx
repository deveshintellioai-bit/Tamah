import { useState, useCallback } from "react";
import Editor from "@monaco-editor/react";
import {
    Zap,
    Bug,
    BookOpen,
    Wand2,
    AlignLeft,
    FileCode,
    Palette,
    FileJson,
    FileText,
    X
} from "lucide-react";

const FILE_ICONS = {
    html: { icon: FileCode, color: "#e34c26" },
    css: { icon: Palette, color: "#264de4" },
    js: { icon: FileCode, color: "#f7df1e" },
    javascript: { icon: FileCode, color: "#f7df1e" },
    ts: { icon: FileCode, color: "#3178c6" },
    typescript: { icon: FileCode, color: "#3178c6" },
    py: { icon: FileCode, color: "#3776ab" },
    python: { icon: FileCode, color: "#3776ab" },
    json: { icon: FileJson, color: "#888888" },
    md: { icon: FileText, color: "#ffffff" },
    default: { icon: FileText, color: "var(--text-muted)" },
};

function getIcon(filename) {
    const ext = filename.split(".").pop().toLowerCase();
    return FILE_ICONS[ext] || FILE_ICONS.default;
}

export default function EditorPanel({
    files,
    setFiles,
    activeFile,
    setActiveFile,
    onOptimize,
    onFix,
    onExplain,
    onImprove,
    loading,
    onRun,
    isRunning,
}) {
    const [editorRef, setEditorRef] = useState(null);
    const currentFile = files[activeFile];

    const handleEditorChange = useCallback(
        (value) => {
            if (!value) return;
            setFiles((prev) => ({
                ...prev,
                [activeFile]: {
                    ...prev[activeFile],
                    content: value,
                },
            }));
        },
        [activeFile, setFiles]
    );

    const handleEditorMount = (editor) => {
        setEditorRef(editor);
    };

    const formatCode = useCallback(() => {
        if (editorRef) {
            editorRef.getAction("editor.action.formatDocument").run();
        }
    }, [editorRef]);

    function handleCloseTab(e, filename) {
        e.stopPropagation();
        const newFiles = { ...files };
        delete newFiles[filename];
        setFiles(newFiles);
        if (activeFile === filename) {
            const remaining = Object.keys(newFiles);
            setActiveFile(remaining[0] || "");
        }
    }

    const activeIcon = getIcon(activeFile);
    const ActiveIcon = activeIcon.icon;

    return (
        <div style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background: "var(--bg-primary)",
        }}>
            {/* Toolbar */}
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 14px",
                background: "var(--bg-secondary)",
                borderBottom: "1px solid var(--border-color)",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <ActiveIcon size={18} style={{ color: activeIcon.color }} />
                    <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>
                        {activeFile}
                    </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {/* AI Action Buttons */}
                    <button
                        type="button"
                        onClick={onOptimize}
                        disabled={loading}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 12px",
                            background: loading ? "var(--bg-tertiary)" : "rgba(224, 175, 104, 0.15)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "6px",
                            color: "var(--accent-yellow)",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.6 : 1,
                            transition: "all 0.15s ease",
                        }}
                    >
                        <Zap size={14} />
                        Optimize
                    </button>
                    <button
                        type="button"
                        onClick={onFix}
                        disabled={loading}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 12px",
                            background: loading ? "var(--bg-tertiary)" : "rgba(247, 118, 142, 0.15)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "6px",
                            color: "var(--accent-red)",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.6 : 1,
                            transition: "all 0.15s ease",
                        }}
                    >
                        <Bug size={14} />
                        Fix
                    </button>
                    <button
                        type="button"
                        onClick={onExplain}
                        disabled={loading}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 12px",
                            background: loading ? "var(--bg-tertiary)" : "rgba(122, 162, 247, 0.15)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "6px",
                            color: "var(--accent-blue)",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.6 : 1,
                            transition: "all 0.15s ease",
                        }}
                    >
                        <BookOpen size={14} />
                        Explain
                    </button>
                    <button
                        type="button"
                        onClick={onImprove}
                        disabled={loading}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 12px",
                            background: loading ? "var(--bg-tertiary)" : "rgba(158, 206, 106, 0.15)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "6px",
                            color: "var(--accent-green)",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.6 : 1,
                            transition: "all 0.15s ease",
                        }}
                    >
                        <Wand2 size={14} />
                        Improve
                    </button>
                    <div style={{ width: "1px", height: "24px", background: "var(--border-color)", margin: "0 4px" }} />
                    <button
                        type="button"
                        onClick={formatCode}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 12px",
                            background: "transparent",
                            border: "1px solid var(--border-color)",
                            borderRadius: "6px",
                            color: "var(--text-secondary)",
                            fontSize: "12px",
                            fontWeight: 500,
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                        }}
                    >
                        <AlignLeft size={14} />
                        Format
                    </button>
                </div>
            </div>

            {/* File Tabs */}
            <div style={{
                display: "flex",
                background: "var(--bg-secondary)",
                borderBottom: "1px solid var(--border-color)",
                overflowX: "auto",
            }}>
                {Object.keys(files).map((filename) => {
                    const fileIcon = getIcon(filename);
                    const FileIcon = fileIcon.icon;
                    const isActive = activeFile === filename;

                    return (
                        <button
                            key={filename}
                            type="button"
                            onClick={() => setActiveFile(filename)}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "10px 14px",
                                background: isActive ? "var(--bg-primary)" : "transparent",
                                border: "none",
                                borderBottom: isActive ? "2px solid var(--accent-blue)" : "2px solid transparent",
                                color: isActive ? "var(--text-primary)" : "var(--text-muted)",
                                fontSize: "12px",
                                fontWeight: isActive ? 500 : 400,
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                                whiteSpace: "nowrap",
                            }}
                        >
                            <FileIcon size={14} style={{ color: fileIcon.color }} />
                            <span>{filename}</span>
                            <button
                                type="button"
                                onClick={(e) => handleCloseTab(e, filename)}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: "16px",
                                    height: "16px",
                                    marginLeft: "4px",
                                    background: "transparent",
                                    border: "none",
                                    borderRadius: "3px",
                                    color: "var(--text-muted)",
                                    cursor: "pointer",
                                    opacity: 0,
                                    transition: "all 0.15s ease",
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = "var(--bg-hover)";
                                    e.currentTarget.style.color = "var(--text-primary)";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = "transparent";
                                    e.currentTarget.style.color = "var(--text-muted)";
                                }}
                            >
                                <X size={12} />
                            </button>
                        </button>
                    );
                })}
            </div>

            {/* Monaco Editor */}
            <div style={{ flex: 1, overflow: "hidden" }}>
                <Editor
                    key={activeFile}
                    height="100%"
                    language={currentFile?.language || "javascript"}
                    value={currentFile?.content || ""}
                    onChange={handleEditorChange}
                    onMount={handleEditorMount}
                    theme="vs-dark"
                    options={{
                        fontSize: 14,
                        fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
                        fontLigatures: true,
                        minimap: { enabled: false },
                        padding: { top: 16, bottom: 16 },
                        scrollBeyondLastLine: false,
                        wordWrap: "on",
                        automaticLayout: true,
                        tabSize: 2,
                        lineNumbers: "on",
                        glyphMargin: false,
                        folding: true,
                        renderLineHighlight: "line",
                        cursorBlinking: "smooth",
                        smoothScrolling: true,
                    }}
                />
            </div>
        </div>
    );
}
