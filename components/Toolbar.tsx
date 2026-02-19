
import React from 'react';
import { AnalysisType, FileSystemItem } from '../types';

interface ToolbarProps {
  openFiles: FileSystemItem[];
  activeFileId: string;
  onAction: (type: AnalysisType) => void;
  onRun: () => void;
  onTabSelect: (id: string) => void;
  onTabClose: (id: string) => void;
  isLoading: boolean;
  onToggleTerminal: () => void;
  isTerminalVisible: boolean;
  onToggleGenerator: () => void;
  isGeneratorVisible: boolean;
  isAutoRun?: boolean;
  onToggleAutoRun?: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  openFiles,
  activeFileId,
  onAction,
  onRun,
  onTabSelect,
  onTabClose,
  isLoading,
  onToggleTerminal,
  isTerminalVisible,
  onToggleGenerator,
  isGeneratorVisible,
  isAutoRun,
  onToggleAutoRun
}) => {
  return (
    <div className="flex flex-col shrink-0">
      {/* Tabs Row */}
      <div className="h-9 bg-zinc-950 flex items-center overflow-x-auto custom-scrollbar border-b border-zinc-800">
        {openFiles.map((file) => (
          <div
            key={file.id}
            onClick={() => onTabSelect(file.id)}
            className={`group h-full px-3 flex items-center gap-2 border-r border-zinc-800 cursor-pointer min-w-[120px] max-w-[200px] transition-colors relative ${activeFileId === file.id ? 'bg-zinc-900 text-white' : 'bg-zinc-950 text-zinc-500 hover:bg-zinc-900/50'
              }`}
          >
            {activeFileId === file.id && (
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-indigo-500"></div>
            )}
            <i className={`fa-solid ${file.name.endsWith('.py') ? 'fa-brands fa-python text-blue-400' :
              file.name.endsWith('.js') ? 'fa-brands fa-js text-yellow-400' :
                file.name.endsWith('.html') ? 'fa-brands fa-html5 text-orange-500' : 'fa-regular fa-file-code'
              } text-[10px]`}></i>
            <span className="text-[11px] truncate flex-1">{file.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(file.id);
              }}
              className="w-4 h-4 rounded hover:bg-zinc-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <i className="fa-solid fa-xmark text-[10px]"></i>
            </button>
          </div>
        ))}
      </div>

      {/* Actions Row */}
      <div className="h-11 bg-zinc-950/50 border-b border-zinc-800 flex items-center px-4 justify-between overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onRun}
            className="px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white flex items-center gap-2 transition-all"
          >
            <i className="fa-solid fa-play"></i>
            Run
          </button>
          <button
            onClick={onToggleTerminal}
            className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${isTerminalVisible
              ? 'bg-zinc-700 text-white'
              : 'bg-zinc-800/40 text-zinc-400 hover:bg-zinc-700 hover:text-white'
              }`}
          >
            <i className="fa-solid fa-terminal text-[10px]"></i>
            Terminal
          </button>
          <button
            onClick={onToggleGenerator}
            className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all border ${isGeneratorVisible
              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-600 hover:text-white'
              }`}
          >
            <i className="fa-solid fa-wand-magic-sparkles text-[10px]"></i>
            AI Generate
          </button>
          <button
            onClick={onToggleAutoRun}
            className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all border ${isAutoRun
              ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-500/20'
              : 'bg-amber-600/10 border-amber-500/20 text-amber-400 hover:bg-amber-600 hover:text-white'
              }`}
            title="Auto-update HTML preview on typing"
          >
            <i className={`fa-solid ${isAutoRun ? 'fa-bolt' : 'fa-circle'} text-[10px]`}></i>
            Auto
          </button>
          <div className="h-4 w-[1px] bg-zinc-800 mx-2"></div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {[
            { type: AnalysisType.REVIEW, label: 'Review', icon: 'fa-magnifying-glass', color: 'indigo' },
            { type: AnalysisType.BUGS, label: 'Bug', icon: 'fa-bug', color: 'red' },
            { type: AnalysisType.OPTIMIZE, label: 'Optimize', icon: 'fa-bolt-lightning', color: 'yellow' },
            { type: AnalysisType.REWRITE, label: 'Rewrite', icon: 'fa-code-compare', color: 'emerald' },
            { type: AnalysisType.SECURITY, label: 'Security', icon: 'fa-shield-halved', color: 'orange' },
          ].map((btn) => (
            <button
              key={btn.type}
              disabled={isLoading}
              onClick={() => onAction(btn.type)}
              className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all border ${isLoading
                ? 'opacity-50 cursor-not-allowed bg-zinc-900 border-zinc-800 text-zinc-500'
                : `bg-${btn.color}-600/5 text-${btn.color}-400 hover:bg-${btn.color}-600 hover:text-white border-${btn.color}-600/10`
                }`}
            >
              <i className={`fa-solid ${btn.icon} text-[10px]`}></i>
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
