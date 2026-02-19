
import React from 'react';
import { AnalysisResult, AnalysisIssue } from '../types';

interface ResultsPanelProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  onApplyFix?: () => void;
}

const SeverityBadge: React.FC<{ severity: string }> = ({ severity }) => {
  const styles = {
    low: 'bg-blue-900/30 text-blue-400 border-blue-900/50',
    medium: 'bg-yellow-900/30 text-yellow-400 border-yellow-900/50',
    high: 'bg-orange-900/30 text-orange-400 border-orange-900/50',
    critical: 'bg-red-900/30 text-red-400 border-red-900/50',
  }[severity] || 'bg-zinc-800 text-zinc-400';

  return (
    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${styles}`}>
      {severity}
    </span>
  );
};

const ResultsPanel: React.FC<ResultsPanelProps> = ({ result, isLoading, onApplyFix }) => {
  if (isLoading) {
    return (
      <div className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <h3 className="text-zinc-200 font-medium mb-2 uppercase text-xs tracking-widest">Analyzing...</h3>
        <p className="text-sm text-zinc-500">TamahAI is deep-diving into your codebase.</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center p-8 text-center text-zinc-600">
        <i className="fa-solid fa-wand-magic-sparkles text-4xl mb-4 opacity-10"></i>
        <p className="text-xs uppercase tracking-widest opacity-40">Ready for Analysis</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-zinc-950 flex flex-col h-full">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/30 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <i className="fa-solid fa-list-check text-indigo-400 text-xs"></i>
          <h2 className="font-semibold text-zinc-200 uppercase tracking-tight text-xs">Analysis Results</h2>
        </div>
        <span className="text-[10px] text-zinc-500 font-mono">
          {result.executionTimeMs}ms
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        <section>
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Executive Summary</h3>
          <p className="text-sm text-zinc-300 leading-relaxed bg-zinc-900/50 p-3 rounded border border-zinc-800 shadow-inner">
            {result.summary}
          </p>
        </section>

        {result.improvedCode && result.type === 'BUGS' && (
          <section className="bg-indigo-900/20 border border-indigo-600/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-wrench text-indigo-400"></i>
                <span className="text-sm text-indigo-300 font-medium">Fixed Code Available</span>
              </div>
              {onApplyFix && (
                <button
                  onClick={onApplyFix}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded transition-colors"
                >
                  View & Apply Fix
                </button>
              )}
            </div>
            <p className="text-xs text-indigo-400/70 mt-2">
              Click to see the corrected code and apply fixes to your file.
            </p>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Findings ({result.issues.length})</h3>
          </div>

          <div className="space-y-4">
            {result.issues.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-zinc-600">
                <i className="fa-solid fa-circle-check text-green-500/30 text-3xl mb-2"></i>
                <p className="text-xs italic text-zinc-600">Code appears optimal.</p>
              </div>
            ) : (
              result.issues.map((issue, idx) => (
                <div key={idx} className="group bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden transition-all hover:border-zinc-700 shadow-md">
                  <div className="p-3 border-b border-zinc-800 flex items-start gap-3">
                    <SeverityBadge severity={issue.severity} />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-bold text-zinc-200 truncate pr-2">{issue.title}</span>
                        {issue.line && (
                          <span className="text-[10px] bg-zinc-800 px-1 rounded text-zinc-500">
                            Line {issue.line}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 leading-normal">
                        {issue.description}
                      </p>
                    </div>
                  </div>
                  {issue.suggestion && (
                    <div className="bg-zinc-950 p-3 border-t border-zinc-800/50">
                      <div className="flex items-center gap-2 mb-2 text-[9px] text-emerald-500 uppercase font-bold tracking-widest">
                        <i className="fa-solid fa-lightbulb"></i>
                        Recommendation
                      </div>
                      <pre className="text-[11px] font-mono text-zinc-500 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                        {issue.suggestion}
                      </pre>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ResultsPanel;
