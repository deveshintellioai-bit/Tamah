import { useState, useRef, useEffect } from "react";
import {
    FileCode,
    Palette,
    FileJson,
    FileText,
    Plus,
    Pencil,
    Trash2,
    X,
    FolderOpen,
    MoreVertical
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
    txt: { icon: FileText, color: "var(--text-muted)" },
    default: { icon: FileText, color: "var(--text-muted)" },
};

const DEFAULT_FILES = {
    "index.html": {
        language: "html",
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Project</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <h1>Hello World</h1>
    <p>Start editing to see your changes!</p>
    <button id="btn">Click me</button>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
    },
    "style.css": {
        language: "css",
        content: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.container {
  text-align: center;
  padding: 2rem;
}

h1 {
  color: #fff;
  font-size: 3rem;
  margin-bottom: 1rem;
}

p {
  color: #a0a0a0;
  margin-bottom: 2rem;
}

button {
  padding: 12px 24px;
  font-size: 1rem;
  background: #58a6ff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

button:hover {
  transform: translateY(-2px);
}`,
    },
    "script.js": {
        language: "javascript",
        content: `// Your JavaScript code here
document.getElementById('btn').addEventListener('click', () => {
  alert('Button clicked!');
  console.log('Hello from Tamah!');
});`,
    },
};

function getLanguageFromFilename(filename) {
    const ext = filename.split(".").pop().toLowerCase();
    const langMap = {
        html: "html",
        htm: "html",
        css: "css",
        js: "javascript",
        jsx: "javascript",
        ts: "typescript",
        tsx: "typescript",
        py: "python",
        json: "json",
        md: "markdown",
    };
    return langMap[ext] || "plaintext";
}

function getIcon(filename) {
    const ext = filename.split(".").pop().toLowerCase();
    return FILE_ICONS[ext] || FILE_ICONS.default;
}

export default function FileExplorer({ files, setFiles, activeFile, setActiveFile, onFileChange }) {
    const [contextMenu, setContextMenu] = useState(null);
    const [renaming, setRenaming] = useState(null);
    const [newName, setNewName] = useState("");
    const [showNewFile, setShowNewFile] = useState(false);
    const [newFileName, setNewFileName] = useState("");
    const inputRef = useRef(null);

    useEffect(() => {
        if (renaming && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [renaming]);

    useEffect(() => {
        const handleClick = () => setContextMenu(null);
        document.addEventListener("click", handleClick);
        return () => document.removeEventListener("click", handleClick);
    }, []);

    function handleContextMenu(e, filename) {
        e.preventDefault();
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            filename,
        });
    }

    function handleRename(filename) {
        setRenaming(filename);
        setNewName(filename);
        setContextMenu(null);
    }

    function handleDelete(filename) {
        const newFiles = { ...files };
        delete newFiles[filename];
        setFiles(newFiles);
        if (activeFile === filename) {
            const remaining = Object.keys(newFiles);
            setActiveFile(remaining[0] || "");
        }
        setContextMenu(null);
    }

    function handleRenameSubmit(e) {
        e.preventDefault();
        if (!newName.trim() || newName === renaming) {
            setRenaming(null);
            return;
        }
        if (files[newName]) {
            alert("File already exists!");
            return;
        }
        const newFiles = { ...files };
        newFiles[newName] = { ...newFiles[renaming], language: getLanguageFromFilename(newName) };
        delete newFiles[renaming];
        setFiles(newFiles);
        if (activeFile === renaming) {
            setActiveFile(newName);
        }
        setRenaming(null);
    }

    function handleNewFile(e) {
        e.preventDefault();
        if (!newFileName.trim()) {
            setShowNewFile(false);
            return;
        }
        if (files[newFileName]) {
            alert("File already exists!");
            return;
        }
        const content = newFileName.endsWith(".html")
            ? "<!DOCTYPE html>\n<html>\n<head>\n  <title></title>\n</head>\n<body>\n  \n</body>\n</html>"
            : newFileName.endsWith(".css")
                ? "/* CSS Styles */\n"
                : newFileName.endsWith(".js")
                    ? "// JavaScript\n"
                    : "";

        setFiles({
            ...files,
            [newFileName]: {
                language: getLanguageFromFilename(newFileName),
                content,
            },
        });
        setActiveFile(newFileName);
        setShowNewFile(false);
        setNewFileName("");
    }

    return (
        <div style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background: "var(--bg-secondary)",
        }}>
            {/* Header */}
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                background: "var(--bg-tertiary)",
                borderBottom: "1px solid var(--border-color)",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <FolderOpen size={18} style={{ color: "var(--accent-yellow)" }} />
                    <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.5px" }}>
                        EXPLORER
                    </span>
                </div>
                <button
                    onClick={() => setShowNewFile(true)}
                    title="New File"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "24px",
                        height: "24px",
                        background: "transparent",
                        border: "none",
                        borderRadius: "4px",
                        color: "var(--text-muted)",
                        cursor: "pointer",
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
                    <Plus size={16} />
                </button>
            </div>

            {/* Project Name */}
            <div style={{
                padding: "10px 16px",
                fontSize: "12px",
                fontWeight: 600,
                color: "var(--text-primary)",
                borderBottom: "1px solid var(--border-color)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
            }}>
                <span style={{ color: "var(--accent-green)" }}>●</span>
                MY PROJECT
            </div>

            {/* Files */}
            <div style={{
                flex: 1,
                overflowY: "auto",
                padding: "8px 0",
            }}>
                {Object.keys(files).map((filename) => {
                    const fileIcon = getIcon(filename);
                    const FileIcon = fileIcon.icon;
                    const isActive = activeFile === filename;

                    return (
                        <div
                            key={filename}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                padding: "8px 16px",
                                margin: "0 8px",
                                borderRadius: "6px",
                                cursor: "pointer",
                                background: isActive ? "var(--bg-hover)" : "transparent",
                                transition: "all 0.15s ease",
                            }}
                            onClick={() => {
                                setActiveFile(filename);
                                onFileChange?.(filename);
                            }}
                            onContextMenu={(e) => handleContextMenu(e, filename)}
                            onMouseEnter={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.background = "var(--bg-hover)";
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.background = "transparent";
                                }
                            }}
                        >
                            <FileIcon size={16} style={{ color: fileIcon.color, flexShrink: 0 }} />
                            {renaming === filename ? (
                                <form onSubmit={handleRenameSubmit} style={{ flex: 1 }}>
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        onBlur={() => setRenaming(null)}
                                        style={{
                                            width: "100%",
                                            background: "var(--bg-primary)",
                                            border: "1px solid var(--accent-blue)",
                                            borderRadius: "4px",
                                            padding: "4px 8px",
                                            color: "var(--text-primary)",
                                            fontSize: "12px",
                                            outline: "none",
                                        }}
                                    />
                                </form>
                            ) : (
                                <>
                                    <span style={{
                                        fontSize: "13px",
                                        color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                                        flex: 1,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                    }}>
                                        {filename}
                                    </span>
                                    <div style={{
                                        display: "flex",
                                        gap: "4px",
                                        opacity: 0,
                                        transition: "opacity 0.15s ease",
                                    }}>
                                        <button
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                width: "20px",
                                                height: "20px",
                                                background: "transparent",
                                                border: "none",
                                                borderRadius: "4px",
                                                color: "var(--text-muted)",
                                                cursor: "pointer",
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRename(filename);
                                            }}
                                            title="Rename"
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = "var(--bg-primary)";
                                                e.currentTarget.style.color = "var(--accent-blue)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = "transparent";
                                                e.currentTarget.style.color = "var(--text-muted)";
                                            }}
                                        >
                                            <Pencil size={12} />
                                        </button>
                                        <button
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                width: "20px",
                                                height: "20px",
                                                background: "transparent",
                                                border: "none",
                                                borderRadius: "4px",
                                                color: "var(--text-muted)",
                                                cursor: "pointer",
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(filename);
                                            }}
                                            title="Delete"
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = "var(--bg-primary)";
                                                e.currentTarget.style.color = "var(--accent-red)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = "transparent";
                                                e.currentTarget.style.color = "var(--text-muted)";
                                            }}
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* New File Modal */}
            {showNewFile && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0, 0, 0, 0.7)",
                        backdropFilter: "blur(4px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1000,
                    }}
                    onClick={() => setShowNewFile(false)}
                >
                    <div
                        style={{
                            background: "var(--bg-secondary)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "12px",
                            width: "400px",
                            maxWidth: "90%",
                            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "16px 20px",
                            borderBottom: "1px solid var(--border-color)",
                        }}>
                            <h3 style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                                New File
                            </h3>
                            <button
                                onClick={() => setShowNewFile(false)}
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "var(--text-muted)",
                                    cursor: "pointer",
                                    padding: "4px",
                                    borderRadius: "4px",
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleNewFile}>
                            <div style={{ padding: "20px" }}>
                                <input
                                    type="text"
                                    value={newFileName}
                                    onChange={(e) => setNewFileName(e.target.value)}
                                    placeholder="filename.js"
                                    autoFocus
                                    style={{
                                        width: "100%",
                                        background: "var(--bg-primary)",
                                        border: "1px solid var(--border-color)",
                                        borderRadius: "8px",
                                        padding: "10px 14px",
                                        color: "var(--text-primary)",
                                        fontSize: "14px",
                                        outline: "none",
                                    }}
                                />
                            </div>
                            <div style={{
                                display: "flex",
                                gap: "12px",
                                justifyContent: "flex-end",
                                padding: "0 20px 20px",
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setShowNewFile(false)}
                                    style={{
                                        padding: "10px 18px",
                                        background: "var(--bg-tertiary)",
                                        border: "1px solid var(--border-color)",
                                        borderRadius: "8px",
                                        color: "var(--text-primary)",
                                        fontSize: "13px",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        padding: "10px 18px",
                                        background: "var(--accent-blue)",
                                        border: "none",
                                        borderRadius: "8px",
                                        color: "var(--bg-primary)",
                                        fontSize: "13px",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Context Menu */}
            {contextMenu && (
                <div
                    style={{
                        position: "fixed",
                        left: contextMenu.x,
                        top: contextMenu.y,
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-color)",
                        borderRadius: "8px",
                        padding: "6px",
                        minWidth: "160px",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                        zIndex: 1000,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            color: "var(--text-primary)",
                            fontSize: "13px",
                        }}
                        onClick={() => handleRename(contextMenu.filename)}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = "var(--bg-hover)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                        }}
                    >
                        <Pencil size={14} style={{ color: "var(--accent-blue)" }} />
                        Rename
                    </div>
                    <div style={{ height: "1px", background: "var(--border-color)", margin: "6px 0" }} />
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            color: "var(--accent-red)",
                            fontSize: "13px",
                        }}
                        onClick={() => handleDelete(contextMenu.filename)}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = "var(--bg-hover)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                        }}
                    >
                        <Trash2 size={14} />
                        Delete
                    </div>
                </div>
            )}
        </div>
    );
}

export { DEFAULT_FILES };
