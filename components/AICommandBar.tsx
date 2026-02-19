
import React, { useState } from 'react';

interface AICommandBarProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
  onClose: () => void;
}

const AICommandBar: React.FC<AICommandBarProps> = ({ onGenerate, isLoading, onClose }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onGenerate(prompt.trim());
    }
  };

  return (
    <div className="absolute top-0 left-0 right-0 z-50 p-4 bg-zinc-950/80 backdrop-blur-md border-b border-indigo-500/30 animate-in slide-in-from-top duration-200">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-3">
        <div className="relative flex-1 group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center bg-zinc-900 rounded-lg border border-zinc-800 focus-within:border-indigo-500 transition-all">
            <i className="fa-solid fa-wand-magic-sparkles text-indigo-400 ml-4"></i>
            <input
              autoFocus
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="What would you like to build? (e.g., 'Generate a Python script for web scraping')"
              className="w-full bg-transparent border-none text-zinc-100 px-4 py-2.5 text-sm outline-none placeholder:text-zinc-600"
              disabled={isLoading}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className={`px-6 rounded-lg font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${
            isLoading || !prompt.trim()
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
          }`}
        >
          {isLoading ? (
            <i className="fa-solid fa-spinner animate-spin"></i>
          ) : (
            <i className="fa-solid fa-paper-plane"></i>
          )}
          {isLoading ? 'Generating' : 'Generate'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-3 rounded-lg border border-zinc-800 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </form>
      <div className="max-w-4xl mx-auto mt-2 flex gap-4">
        <span className="text-[10px] text-zinc-600 uppercase tracking-tighter">Suggestions:</span>
        <button onClick={() => setPrompt("Write a REST API with Express")} className="text-[10px] text-zinc-500 hover:text-indigo-400 transition-colors">Express API</button>
        <button onClick={() => setPrompt("Create a Python data visualization script using Matplotlib")} className="text-[10px] text-zinc-500 hover:text-indigo-400 transition-colors">Python Plotting</button>
        <button onClick={() => setPrompt("Build a responsive React contact form component")} className="text-[10px] text-zinc-500 hover:text-indigo-400 transition-colors">React Form</button>
      </div>
    </div>
  );
};

export default AICommandBar;
