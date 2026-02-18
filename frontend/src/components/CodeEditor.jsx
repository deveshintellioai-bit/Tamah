import Editor from "@monaco-editor/react";

const DEFAULT_CODE = `// Welcome to Tamah AI Code Editor
// Write your JavaScript code here and use the AI tools on the right!

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10));
`;

export default function CodeEditor({ code, onChange }) {
    return (
        <div className="h-full w-full">
            <Editor
                height="100%"
                defaultLanguage="javascript"
                defaultValue={DEFAULT_CODE}
                value={code}
                onChange={(value) => onChange(value ?? "")}
                theme="vs-dark"
                options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                    wordWrap: "on",
                    automaticLayout: true,
                    tabSize: 2,
                }}
            />
        </div>
    );
}

export { DEFAULT_CODE };
