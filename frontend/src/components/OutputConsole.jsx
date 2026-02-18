export default function OutputConsole({ output, isRunning }) {
    return (
        <div className="h-full flex flex-col bg-dark-800 border-t border-dark-600">
            <div className="flex items-center justify-between px-4 py-2 bg-dark-700 border-b border-dark-600">
                <span className="text-sm font-medium text-gray-400">Console Output</span>
                {isRunning && (
                    <span className="text-xs text-accent-yellow animate-pulse">Running...</span>
                )}
            </div>
            <pre className="flex-1 p-4 overflow-auto text-sm font-mono text-gray-300 whitespace-pre-wrap">
                {output || "// Output will appear here after running your code"}
            </pre>
        </div>
    );
}
