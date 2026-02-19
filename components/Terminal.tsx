
import React, { useRef, useEffect, useState } from 'react';

interface TerminalProps {
  logs: string[];
  htmlPreview?: string;
  onClear: () => void;
  isVisible: boolean;
  onClose: () => void;
  height: number;
  onResize: (e: React.MouseEvent) => void;
  onInput?: (input: string) => void;
  isWaitingForInput?: boolean;
}

const Terminal: React.FC<TerminalProps> = ({
  logs,
  htmlPreview,
  onClear,
  isVisible,
  onClose,
  height,
  onResize,
  onInput,
  isWaitingForInput
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  // Helper to add logs from parent (for input echo)
  const [localLogs, setLocalLogs] = useState<string[]>([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, localLogs, isWaitingForInput]);

  useEffect(() => {
    if (isWaitingForInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isWaitingForInput]);

  // Combine props logs with local logs (for input echo)
  const allLogs = [...logs, ...localLogs];

  // Echo input to terminal when submitted
  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && onInput) {
      // Add the input to local logs for display
      setLocalLogs(prev => [...prev, `> ${inputValue}`]);
      onInput(inputValue);
      setInputValue('');
    }
  };

  if (!isVisible) return null;

  return (
    <div
      style={{ height }}
      className="relative bg-zinc-950 border-t border-zinc-800 flex flex-col overflow-hidden shadow-[0_-10px_20px_rgba(0,0,0,0.5)] z-40 shrink-0"
    >
      {/* Resize Handle */}
      <div
        onMouseDown={onResize}
        className="absolute top-0 left-0 right-0 h-1 cursor-n-resize hover:bg-indigo-500/50 z-50 transition-colors"
      />

      <div className="h-9 bg-zinc-900 px-4 flex items-center justify-between border-b border-zinc-800 shrink-0">
        <div className="flex gap-4 h-full">
          <button className="text-[10px] font-bold text-white uppercase border-b-2 border-indigo-500 px-1 py-1 flex items-center gap-2">
            <i className="fa-solid fa-terminal text-[8px]"></i> Terminal
          </button>
          <button className="text-[10px] font-bold text-zinc-500 uppercase hover:text-white transition-colors flex items-center">Problems</button>
          {htmlPreview && (
            <button className="text-[10px] font-bold text-emerald-500 uppercase border-b-2 border-emerald-500 px-1 py-1 flex items-center gap-2">
              <i className="fa-solid fa-globe text-[10px]"></i> Live Preview
            </button>
          )}
        </div>
        <div className="flex gap-4 text-zinc-500">
          <button onClick={onClear} className="hover:text-white transition-colors" title="Clear Console"><i className="fa-solid fa-ban text-xs"></i></button>
          <button onClick={onClose} className="hover:text-red-400 transition-colors" title="Close Panel"><i className="fa-solid fa-xmark text-xs"></i></button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0 bg-black/40">
        <div
          ref={scrollRef}
          className={`flex-1 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed custom-scrollbar ${htmlPreview ? 'max-w-[50%] border-r border-zinc-800' : 'w-full'}`}
        >
          {allLogs.length === 0 && !isWaitingForInput ? (
            <div className="flex flex-col gap-1">
              <span className="text-zinc-600 italic">No output yet. Run some code to see results here.</span>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-emerald-500">tamah@ai</span>
                <span className="text-zinc-500">:</span>
                <span className="text-indigo-400">~/workspace</span>
                <span className="text-zinc-500">$</span>
                <span className="w-2 h-4 bg-zinc-500 animate-pulse"></span>
              </div>
            </div>
          ) : (
            <>
              {allLogs.map((log, i) => (
                <div key={i} className="mb-1 flex gap-3 group">
                  <span className="text-zinc-700 shrink-0 select-none text-[10px] mt-1">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                  <span className={`break-all ${log.startsWith('>') || log.startsWith('node ') || log.startsWith('python') || log.startsWith('./') ? 'text-indigo-400 font-bold' :
                    log.includes('Error:') || log.includes('failed') ? 'text-red-400' : 'text-zinc-300'
                    }`}>
                    {log}
                  </span>
                </div>
              ))}

              {/* Input Line */}
              {isWaitingForInput ? (
                <form onSubmit={handleInputSubmit} className="flex items-center gap-2 mt-2">
                  <span className="text-emerald-500">tamah@ai</span>
                  <span className="text-zinc-500">:</span>
                  <span className="text-indigo-400">~/workspace</span>
                  <span className="text-zinc-500">$</span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-zinc-100 font-mono text-[13px]"
                    placeholder="Enter input..."
                    autoFocus
                  />
                </form>
              ) : (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-emerald-500">tamah@ai</span>
                  <span className="text-zinc-500">:</span>
                  <span className="text-indigo-400">~/workspace</span>
                  <span className="text-zinc-500">$</span>
                  <span className="w-2 h-4 bg-zinc-500 animate-pulse"></span>
                </div>
              )}
            </>
          )}
        </div>

        {htmlPreview && (
          <div className="flex-1 bg-white relative">
            <div className="absolute top-2 right-2 z-10 bg-zinc-100/90 border border-zinc-300 rounded px-2 py-0.5 text-[9px] font-bold text-zinc-500 shadow-sm pointer-events-none uppercase tracking-widest backdrop-blur-sm">
              Live Browser View
            </div>
            <iframe
              srcDoc={htmlPreview}
              className="w-full h-full border-none bg-white"
              title="Tamah Browser Preview"
              sandbox="allow-scripts"
            />
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #444; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
};

export default Terminal;
