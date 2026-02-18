import { useState } from "react";
import { optimizeCode, fixCode, explainCode, improveCode } from "../services/api.js";
import Scoreboard from "./Scoreboard.jsx";
import DiffViewer from "./DiffViewer.jsx";

const AI_ACTIONS = [
    { key: "optimize", label: "⚡ Optimize Code", fn: optimizeCode, codeKey: "optimizedCode" },
    { key: "fix", label: "🐛 Fix Bugs", fn: fixCode, codeKey: "fixedCode" },
    { key: "explain", label: "📖 Explain Code", fn: explainCode, codeKey: null },
    { key: "improve", label: "✨ Improve Entire File", fn: improveCode, codeKey: "improvedCode" },
];

export default function AIPanel({ code, onApplyCode }) {
    const [loading, setLoading] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [pendingCode, setPendingCode] = useState(null);
    const [activeAction, setActiveAction] = useState(null);

    async function handleAction(action) {
        setLoading(action.key);
        setError(null);
        setResult(null);
        setPendingCode(null);
        setActiveAction(action);

        try {
            const res = await action.fn(code);
            const data = res.data;
            setResult(data);

            if (action.codeKey && data[action.codeKey]) {
                setPendingCode(data[action.codeKey]);
            }
        } catch (err) {
            setError(err.response?.data?.error || err.message || "Something went wrong");
        } finally {
            setLoading(null);
        }
    }

    function handleApply() {
        if (pendingCode) {
            onApplyCode(pendingCode);
            setPendingCode(null);
        }
    }

    function handleDiscard() {
        setPendingCode(null);
    }

    return (
        <div className="h-full flex flex-col bg-dark-800 border-l border-dark-600 overflow-y-auto">
            <div className="px-4 py-3 bg-dark-700 border-b border-dark-600">
                <h2 className="text-sm font-semibold text-gray-300">🤖 AI Assistant</h2>
            </div>

            {/* Action Buttons */}
            <div className="p-4 space-y-2">
                {AI_ACTIONS.map((action) => (
                    <button
                        key={action.key}
                        onClick={() => handleAction(action)}
                        disabled={loading !== null}
                        className="w-full px-4 py-2.5 text-sm font-medium text-left rounded-lg
              bg-dark-700 border border-dark-600 hover:border-accent-blue hover:bg-dark-600
              disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {loading === action.key ? (
                            <span className="animate-pulse">Processing...</span>
                        ) : (
                            action.label
                        )}
                    </button>
                ))}
            </div>

            {/* Error */}
            {error && (
                <div className="mx-4 p-3 bg-accent-red/10 border border-accent-red/30 rounded-lg text-sm text-accent-red">
                    {error}
                </div>
            )}

            {/* Diff Preview */}
            {pendingCode && (
                <div className="px-4 pb-4">
                    <DiffViewer
                        original={code}
                        modified={pendingCode}
                        onApply={handleApply}
                        onDiscard={handleDiscard}
                    />
                </div>
            )}

            {/* Explanation */}
            {result?.explanation && (
                <div className="px-4 pb-4">
                    <div className="p-4 bg-dark-700 rounded-lg border border-dark-600 space-y-3">
                        <h3 className="text-sm font-semibold text-gray-300">Explanation</h3>
                        <p className="text-sm text-gray-400 leading-relaxed">{result.explanation}</p>
                        {result.sections?.map((section, i) => (
                            <div key={i}>
                                <h4 className="text-xs font-semibold text-accent-blue">{section.title}</h4>
                                <p className="text-xs text-gray-400 mt-1">{section.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Changes / Bugs / Improvements list */}
            {(result?.changes || result?.bugs || result?.improvements) && (
                <div className="px-4 pb-4">
                    <div className="p-4 bg-dark-700 rounded-lg border border-dark-600 space-y-2">
                        <h3 className="text-sm font-semibold text-gray-300">
                            {result.changes ? "Changes" : result.bugs ? "Bugs Found" : "Improvements"}
                        </h3>
                        <ul className="space-y-1">
                            {(result.changes || result.bugs || result.improvements).map((item, i) => (
                                <li key={i} className="text-xs text-gray-400 flex gap-2">
                                    <span className="text-accent-blue">•</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Score */}
            {result?.score && (
                <div className="px-4 pb-4">
                    <Scoreboard score={result.score} />
                </div>
            )}
        </div>
    );
}
