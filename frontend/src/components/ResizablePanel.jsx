import { useState, useCallback, useEffect, useRef } from "react";

/**
 * Custom Resizable Panel Component
 * Provides drag-to-resize functionality for panels
 */

export function ResizablePanelGroup({ direction = "horizontal", children, style = {} }) {
    const containerStyle = {
        display: "flex",
        flexDirection: direction,
        height: "100%",
        width: "100%",
        ...style,
    };

    return (
        <div style={containerStyle} className="resizable-panel-group">
            {children}
        </div>
    );
}

export function ResizablePanel({ children, defaultSize = 33, minSize = 10, maxSize = 90, direction = "horizontal", onResize, style = {} }) {
    const [size, setSize] = useState(defaultSize);
    const panelRef = useRef(null);
    const isResizing = useRef(false);
    const startPos = useRef(0);
    const startSize = useRef(0);

    const handleMouseDown = useCallback((e) => {
        e.preventDefault();
        isResizing.current = true;
        startPos.current = direction === "horizontal" ? e.clientX : e.clientY;
        startSize.current = size;
        document.body.style.cursor = direction === "horizontal" ? "col-resize" : "row-resize";
        document.body.style.userSelect = "none";
    }, [direction, size]);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isResizing.current) return;

            const currentPos = direction === "horizontal" ? e.clientX : e.clientY;
            const delta = currentPos - startPos.current;
            const container = panelRef.current?.parentElement;
            if (!container) return;

            const containerSize = direction === "horizontal" ? container.offsetWidth : container.offsetHeight;
            const deltaPercent = (delta / containerSize) * 100;
            let newSize = startSize.current + deltaPercent;

            // Clamp to min/max
            newSize = Math.max(minSize, Math.min(maxSize, newSize));
            setSize(newSize);

            if (onResize) {
                onResize(newSize);
            }
        };

        const handleMouseUp = () => {
            isResizing.current = false;
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);

        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        };
    }, [direction, minSize, maxSize, onResize]);

    const panelStyle = {
        flex: `0 0 ${size}%`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
    };

    return (
        <div ref={panelRef} style={panelStyle} className="resizable-panel">
            {children}
        </div>
    );
}

export function PanelResizeHandle({ direction = "horizontal", onMouseDown, style = {} }) {
    const handleStyle = {
        flex: "0 0 6px",
        background: "var(--bg-tertiary)",
        cursor: direction === "horizontal" ? "col-resize" : "row-resize",
        transition: "background 0.15s",
        ...style,
    };

    return (
        <div
            style={handleStyle}
            onMouseDown={onMouseDown}
            className="resize-handle"
            onMouseEnter={(e) => e.target.style.background = "var(--accent-blue)"}
            onMouseLeave={(e) => e.target.style.background = "var(--bg-tertiary)"}
        />
    );
}

export default { ResizablePanelGroup, ResizablePanel, PanelResizeHandle };
