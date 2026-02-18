import { useMemo } from "react";
import { diffLines } from "diff";

export default function DiffViewer({ original, modified, onApply, onDiscard }) {
    const diffResult = useMemo(() => {
        if (!original || !modified) return [];
        return diffLines(original, modified);
    }, [original, modified]);

    if (!modified) return null;

    return (
        <div className="flex flex-col bg-dark-800 border border-dark-600 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-dark-700 border-b border-dark-600">
                <span className="text-sm font-medium text-gray-400">Diff Preview</span>
                <div className="flex gap-2">
                    <button
                        onClick={onApply}
                        className="px-3 py-1 text-xs font-medium bg-accent-green/20 text-accent-green rounded hover:bg-accent-green/30 transition-colors"
                    >
                        Apply Changes
                    </button>
                    <button
                        onClick={onDiscard}
                        className="px-3 py-1 text-xs font-medium bg-accent-red/20 text-accent-red rounded hover:bg-accent-red/30 transition-colors"
                    >
                        Discard
                    </button>
                </div>
            </div>
            <pre className="p-4 overflow-auto text-sm font-mono max-h-64">
                {diffResult.map((part, i) => {
                    const color = part.added
                        ? "text-accent-green bg-accent-green/10"
                        : part.removed
                            ? "text-accent-red bg-accent-red/10"
                            : "text-gray-400";
                    const prefix = part.added ? "+ " : part.removed ? "- " : "  ";
                    return (
                        <span key={i} className={color}>
                            {part.value
                                .split("\n")
                                .filter((line, idx, arr) => idx < arr.length - 1 || line)
                                .map((line, j) => (
                                    <span key={j}>
                                        {prefix}
                                        {line}
                                        {"\n"}
                                    </span>
                                ))}
                        </span>
                    );
                })}
            </pre>
        </div>
    );
}
