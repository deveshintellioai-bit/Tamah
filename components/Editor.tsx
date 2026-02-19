
import React from 'react';
import MonacoEditor, { DiffEditor } from '@monaco-editor/react';
import { Language } from '../types';

interface EditorProps {
  code: string;
  originalCode?: string;
  onChange: (value: string | undefined) => void;
  language: Language;
  showDiff?: boolean;
}

const Editor: React.FC<EditorProps> = ({ code, originalCode, onChange, language, showDiff }) => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1e1e1e]">
      {showDiff && originalCode ? (
        <DiffEditor
          height="100%"
          language={language}
          theme="vs-dark"
          original={originalCode}
          modified={code}
          options={{
            readOnly: true,
            renderSideBySide: true,
            scrollBeyondLastLine: false,
            minimap: { enabled: false },
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
          }}
        />
      ) : (
        <MonacoEditor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={onChange}
          options={{
            automaticLayout: true,
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            padding: { top: 16 },
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            renderLineHighlight: "all",
            smoothScrolling: true,
          }}
        />
      )}
    </div>
  );
};

export default Editor;
