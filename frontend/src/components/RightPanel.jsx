import { useState } from "react";
import { 
  Bot, 
  Monitor, 
  Smartphone, 
  Tablet, 
  Maximize2, 
  RotateCcw,
  X,
  ChevronDown,
  ChevronUp
} from "lucide-react";

export default function RightPanel({ 
  output, 
  onRun, 
  isRunning, 
  onClear, 
  files, 
  showPreview, 
  onTogglePreview 
}) {
  const [deviceMode, setDeviceMode] = useState("desktop");
  const [previewKey, setPreviewKey] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const getPreviewContent = () => {
    const html = files["index.html"]?.content || "";
    const css = files["style.css"]?.content || "";
    const js = files["script.js"]?.content || "";

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            ${css}
            body { 
              margin: 0; 
              padding: 20px; 
              font-family: system-ui, -apple-system, sans-serif;
              background: white;
              color: #333;
            }
          </style>
        </head>
        <body>
          ${html}
          <script>
            try {
              ${js}
            } catch(e) {
              console.error(e);
              document.body.innerHTML += '<div style="color: red; padding: 10px; margin-top: 10px; background: #fee; border-radius: 4px;"><strong>Error:</strong> ' + e.message + '</div>';
            }
          <\/script>
        </body>
      </html>
    `;
  };

  const handleRefresh = () => {
    setPreviewKey(prev => prev + 1);
  };

  const getDeviceWidth = () => {
    switch (deviceMode) {
      case "mobile": return "375px";
      case "tablet": return "768px";
      default: return "100%";
    }
  };

  return (
    <div style={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: "var(--bg-secondary)",
    }}>
      {/* Preview Panel */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
      }}>
        {/* Panel Header */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          background: "var(--bg-tertiary)",
          borderBottom: "1px solid var(--border-color)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Monitor size={16} style={{ color: "var(--accent-blue)" }} />
            <span style={{ 
              fontSize: "13px", 
              fontWeight: 600, 
              color: "var(--text-primary)" 
            }}>
              Live Preview
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              type="button"
              onClick={() => setDeviceMode("desktop")}
              style={{
                padding: "6px",
                background: deviceMode === "desktop" ? "var(--accent-blue)" : "transparent",
                border: "none",
                borderRadius: "6px",
                color: deviceMode === "desktop" ? "white" : "var(--text-muted)",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              title="Desktop"
            >
              <Monitor size={16} />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("tablet")}
              style={{
                padding: "6px",
                background: deviceMode === "tablet" ? "var(--accent-blue)" : "transparent",
                border: "none",
                borderRadius: "6px",
                color: deviceMode === "tablet" ? "white" : "var(--text-muted)",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              title="Tablet"
            >
              <Tablet size={16} />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("mobile")}
              style={{
                padding: "6px",
                background: deviceMode === "mobile" ? "var(--accent-blue)" : "transparent",
                border: "none",
                borderRadius: "6px",
                color: deviceMode === "mobile" ? "white" : "var(--text-muted)",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              title="Mobile"
            >
              <Smartphone size={16} />
            </button>
            <div style={{ width: "1px", height: "20px", background: "var(--border-color)", margin: "0 4px" }} />
            <button
              type="button"
              onClick={handleRefresh}
              style={{
                padding: "6px",
                background: "transparent",
                border: "none",
                borderRadius: "6px",
                color: "var(--text-muted)",
                cursor: "pointer",
              }}
              title="Refresh"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Preview Content */}
        <div style={{
          flex: 1,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "16px",
          background: "var(--bg-primary)",
          overflow: "auto",
        }}>
          <div style={{
            width: getDeviceWidth(),
            height: "100%",
            maxWidth: "100%",
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            overflow: "hidden",
            transition: "width 0.3s ease",
          }}>
            <iframe
              key={previewKey}
              srcDoc={getPreviewContent()}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
                background: "white",
              }}
              sandbox="allow-scripts allow-modals"
              title="Live Preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
