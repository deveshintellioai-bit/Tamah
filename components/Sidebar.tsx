
import React, { useState, useEffect, useRef } from 'react';
import { HistoryItem, FileSystemItem } from '../types';

interface SidebarProps {
  items: FileSystemItem[];
  activeFileId: string;
  onSelect: (id: string) => void;
  onCreate: (type: 'file' | 'folder', parentId: string | null) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onToggleFolder: (id: string) => void;
  onImportFiles: (files: FileList) => void;
  onImportFolder: (files: FileList) => void;
  history: HistoryItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ 
  items, activeFileId, onSelect, onCreate, onDelete, onRename, onToggleFolder, onImportFiles, onImportFolder, history 
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, id: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, id });
  };

  const startRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditValue(currentName);
  };

  const submitRename = (id: string) => {
    if (editValue.trim()) {
      onRename(id, editValue.trim());
    }
    setEditingId(null);
  };

  const getIcon = (item: FileSystemItem) => {
    if (item.type === 'folder') {
      return item.isOpen ? 'fa-regular fa-folder-open text-yellow-500' : 'fa-regular fa-folder text-yellow-500';
    }
    const ext = item.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'py': return 'fa-brands fa-python text-blue-400';
      case 'js': return 'fa-brands fa-js text-yellow-400';
      case 'ts': return 'fa-brands fa-js text-blue-500';
      case 'html': return 'fa-brands fa-html5 text-orange-500';
      case 'css': return 'fa-brands fa-css3 text-blue-300';
      case 'cpp': return 'fa-solid fa-c text-purple-400';
      default: return 'fa-regular fa-file-code text-zinc-400';
    }
  };

  const renderItem = (item: FileSystemItem, depth: number = 0) => {
    const isActive = activeFileId === item.id;
    const children = items.filter(i => i.parentId === item.id);

    return (
      <React.Fragment key={item.id}>
        <div 
          className={`group flex items-center gap-2 px-2 py-1 cursor-pointer transition-colors border-l-2 ${
            isActive ? 'bg-zinc-800 border-indigo-500 text-white' : 'border-transparent text-zinc-400 hover:bg-zinc-900'
          }`}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => item.type === 'folder' ? onToggleFolder(item.id) : onSelect(item.id)}
          onContextMenu={(e) => handleContextMenu(e, item.id)}
        >
          <i className={`fa-solid ${getIcon(item)} text-xs w-4 text-center`}></i>
          {editingId === item.id ? (
            <input
              autoFocus
              className="bg-zinc-700 text-white text-xs px-1 rounded outline-none w-full"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => submitRename(item.id)}
              onKeyDown={(e) => e.key === 'Enter' && submitRename(item.id)}
            />
          ) : (
            <span className="text-xs truncate flex-1">{item.name}</span>
          )}
        </div>
        {item.type === 'folder' && item.isOpen && (
          <div className="flex flex-col">
            {children.map(child => renderItem(child, depth + 1))}
          </div>
        )}
      </React.Fragment>
    );
  };

  const rootItems = items.filter(i => !i.parentId);

  return (
    <div className="h-full flex flex-col bg-zinc-950 select-none">
      <input type="file" multiple ref={fileInputRef} className="hidden" onChange={(e) => e.target.files && onImportFiles(e.target.files)} />
      {/* Fix: Using type assertion to bypass TypeScript error for non-standard webkitdirectory attribute */}
      <input type="file" {...({ webkitdirectory: "", directory: "" } as any)} ref={folderInputRef} className="hidden" onChange={(e) => e.target.files && onImportFolder(e.target.files)} />
      
      <div className="p-3 border-b border-zinc-800 flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Explorer</span>
        <div className="flex gap-2">
          <button onClick={() => onCreate('file', null)} className="text-zinc-500 hover:text-white transition-colors" title="New File">
            <i className="fa-solid fa-file-circle-plus text-xs"></i>
          </button>
          <button onClick={() => onCreate('folder', null)} className="text-zinc-500 hover:text-white transition-colors" title="New Folder">
            <i className="fa-solid fa-folder-plus text-xs"></i>
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="text-zinc-500 hover:text-white transition-colors" title="Open File(s)">
            <i className="fa-solid fa-file-arrow-up text-xs"></i>
          </button>
          <button onClick={() => folderInputRef.current?.click()} className="text-zinc-500 hover:text-white transition-colors" title="Open Folder">
            <i className="fa-solid fa-folder-open text-xs"></i>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar overflow-x-hidden">
        {rootItems.map(item => renderItem(item))}
      </div>

      <div className="h-1/3 border-t border-zinc-800 flex flex-col overflow-hidden shrink-0">
        <div className="p-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900">Activity</div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {history.map(h => (
            <div key={h.id} className="p-2 bg-zinc-900/40 rounded border border-transparent hover:border-zinc-800">
              <div className="flex justify-between text-[9px] mb-1">
                <span className="text-indigo-400 font-bold uppercase">{h.type}</span>
                <span className="text-zinc-600">{new Date(h.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
              </div>
              <div className="text-[10px] text-zinc-300 truncate">{h.fileName}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 text-[10px] text-zinc-500 flex justify-between shrink-0">
        <span><i className="fa-solid fa-circle text-[6px] text-green-500 mr-1 animate-pulse"></i> Online</span>
        <span>Tamah v2.1</span>
      </div>

      {contextMenu && (
        <div 
          className="fixed z-[100] bg-zinc-900 border border-zinc-800 rounded shadow-xl py-1 min-w-[120px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          <button 
            className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-indigo-600 hover:text-white flex items-center gap-2"
            onClick={() => startRename(contextMenu.id, items.find(i => i.id === contextMenu.id)?.name || '')}
          >
            <i className="fa-solid fa-pen-to-square"></i> Rename
          </button>
          <button 
            className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-600 hover:text-white flex items-center gap-2"
            onClick={() => onDelete(contextMenu.id)}
          >
            <i className="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #444; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
};

export default Sidebar;
