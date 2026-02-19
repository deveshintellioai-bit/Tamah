
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import Editor from './components/Editor';
import ResultsPanel from './components/ResultsPanel';
import Terminal from './components/Terminal';
import AICommandBar from './components/AICommandBar';
import { analyzeCode } from './services/geminiService';
import { Language, AnalysisType, AnalysisResult, HistoryItem, FileSystemItem } from './types';

// Global Pyodide instance
let pyodideInstance: any = null;

const INITIAL_ITEMS: FileSystemItem[] = [
  { id: '1', name: 'src', type: 'folder', parentId: null, isOpen: true },
  { id: '2', name: 'main.py', type: 'file', parentId: '1', content: 'import math\n\nprint("Hello from Tamah.AI Python Environment!")\n\ndef calculate_circle(radius):\n    area = math.pi * radius**2\n    return area\n\nr = 5\nprint(f"Area of circle with radius {r} is {calculate_circle(r):.2f}")\n\nfor i in range(3):\n    print(f"Step {i+1} complete...")\n\n# Test user input\nname = input("What is your name? ")\nprint(f"Hello, {name}!")\nage = input("How old are you? ")\nprint(f"You are {age} years old.")', language: 'python' },
  { id: '3', name: 'index.html', type: 'file', parentId: '1', content: '<!DOCTYPE html>\n<html>\n<head>\n<style>\n  body { font-family: sans-serif; background: #09090b; color: white; text-align: center; padding-top: 50px; }\n  .card { background: #18181b; padding: 40px; border-radius: 12px; border: 1px solid #27272a; display: inline-block; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }\n</style>\n</head>\n<body>\n  <div class="card">\n    <h1 style="color: #6366f1; font-size: 48px;">TAMAH.AI</h1>\n    <p style="opacity: 0.6">Live HTML Preview Sandbox</p>\n    <button onclick="alert(\'Hello!\')">Interactive Test</button>\n  </div>\n</body>\n</html>', language: 'html' },
  { id: '4', name: 'hello.js', type: 'file', parentId: '1', content: 'console.log("Welcome to Tamah.AI JavaScript Runtime");\n\nconst user = { name: "Developer", role: "Elite" };\nconsole.log("Active User:", user);\n\nsetTimeout(() => {\n  console.log("Async log: 500ms passed.");\n}, 500);', language: 'javascript' }
];

const App: React.FC = () => {
  const [items, setItems] = useState<FileSystemItem[]>(() => {
    const saved = localStorage.getItem('tamah_v2_fs_restore');
    return saved ? JSON.parse(saved) : INITIAL_ITEMS;
  });

  const [openFileIds, setOpenFileIds] = useState<string[]>(['2', '3', '4']);
  const [activeFileId, setActiveFileId] = useState<string>('2');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [resultsWidth, setResultsWidth] = useState(400);
  const [terminalHeight, setTerminalHeight] = useState(280);

  const [showTerminal, setShowTerminal] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [htmlPreview, setHtmlPreview] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingForInput, setIsWaitingForInput] = useState(false);
  const inputResolverRef = useRef<((value: string) => void) | null>(null);

  const [isDiffMode, setIsDiffMode] = useState(false);
  const [isAutoRun, setIsAutoRun] = useState(false);
  const [originalContent, setOriginalContent] = useState<string>('');
  const [proposedContent, setProposedContent] = useState<string>('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const activeFile = items.find(f => f.id === activeFileId && f.type === 'file') || items.find(i => i.type === 'file')!;

  useEffect(() => {
    localStorage.setItem('tamah_v2_fs_restore', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    const initPyodide = async () => {
      try {
        if (!(window as any).loadPyodide) return;
        pyodideInstance = await (window as any).loadPyodide();
        console.log("Pyodide Initialized Successfully");
      } catch (e) {
        console.error("Failed to load Pyodide runtime:", e);
      }
    };
    initPyodide();
  }, []);

  const detectLanguage = (name: string): Language => {
    const ext = name.split('.').pop()?.toLowerCase();
    const map: Record<string, Language> = {
      py: 'python', js: 'javascript', ts: 'typescript',
      java: 'java', cpp: 'cpp', css: 'css', html: 'html', json: 'json', md: 'markdown'
    };
    return map[ext || ''] || 'javascript';
  };

  const handleSelectFile = (id: string) => {
    setActiveFileId(id);
    setIsDiffMode(false);
    if (!openFileIds.includes(id)) {
      setOpenFileIds(prev => [...prev, id]);
    }
  };

  const handleCloseTab = (id: string) => {
    const newOpenFiles = openFileIds.filter(fid => fid !== id);
    setOpenFileIds(newOpenFiles);
    if (activeFileId === id && newOpenFiles.length > 0) {
      setActiveFileId(newOpenFiles[newOpenFiles.length - 1]);
    } else if (newOpenFiles.length === 0) {
      setActiveFileId('');
    }
  };

  const handleCreate = (type: 'file' | 'folder', parentId: string | null, nameOverride?: string) => {
    const name = nameOverride || (type === 'file' ? 'app.py' : 'new_folder');
    const newItem: FileSystemItem = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      type,
      parentId,
      content: type === 'file' ? '' : undefined,
      language: type === 'file' ? detectLanguage(name) : undefined,
      isOpen: type === 'folder' ? true : undefined
    };
    setItems(prev => [...prev, newItem]);
    if (type === 'file') handleSelectFile(newItem.id);
    return newItem;
  };

  const handleImportFiles = async (files: FileList) => {
    const newItems: FileSystemItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const content = await file.text();
      newItems.push({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: 'file',
        parentId: null,
        content,
        language: detectLanguage(file.name)
      });
    }
    setItems(prev => [...prev, ...newItems]);
    if (newItems.length > 0) handleSelectFile(newItems[0].id);
  };

  const handleImportFolder = async (files: FileList) => {
    const newItems: FileSystemItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const content = await file.text();
      newItems.push({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: 'file',
        parentId: null,
        content,
        language: detectLanguage(file.name)
      });
    }
    setItems(prev => [...prev, ...newItems]);
  };

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id && i.parentId !== id));
    handleCloseTab(id);
  };

  const handleRename = (id: string, newName: string) => {
    setItems(prev => prev.map(i => {
      if (i.id === id) {
        return { ...i, name: newName, language: i.type === 'file' ? detectLanguage(newName) : i.language };
      }
      return i;
    }));
  };

  const updateActiveContent = (newContent: string) => {
    if (!activeFileId) return;
    setItems(prev => prev.map(i => i.id === activeFileId ? { ...i, content: newContent } : i));
    
    // Auto-run: update HTML preview immediately when typing in HTML files
    if (isAutoRun && activeFile?.language === 'html') {
      setShowTerminal(true);
      setHtmlPreview(newContent);
    }
  };

  const handleAction = async (type: AnalysisType, customPrompt?: string) => {
    if (!activeFile && type !== AnalysisType.GENERATE) return;
    setIsLoading(true);
    setIsDiffMode(false);

    const contextCode = activeFile?.content || '';
    const contextLang = activeFile?.language || 'javascript';

    const analysisResult = await analyzeCode(contextCode, contextLang, type, customPrompt);

    setResult(analysisResult);
    setIsLoading(false);

    if (analysisResult.status === 'success') {
      setHistory(prev => [{
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        type,
        fileName: activeFile?.name || 'Generated Snippet',
        summary: analysisResult.summary
      }, ...prev].slice(0, 20));

      if (analysisResult.improvedCode) {
        if (type === AnalysisType.GENERATE) {
          // If generated, show in diff mode so user can accept or discard
          setOriginalContent('');
          setProposedContent(analysisResult.improvedCode);
          setIsDiffMode(true);
          setShowGenerator(false);
        } else if (type === AnalysisType.REWRITE || type === AnalysisType.OPTIMIZE || type === AnalysisType.BUGS) {
          // For bug fixes, show the improved code for user to accept
          setOriginalContent(activeFile?.content || '');
          setProposedContent(analysisResult.improvedCode);
          setIsDiffMode(true);
        }
      }
    }
  };

  const handleRun = async () => {
    if (!activeFile) return;
    setShowTerminal(true);
    setHtmlPreview(undefined);
    const code = activeFile.content || '';
    const name = activeFile.name;

    if (activeFile.language === 'html') {
      setHtmlPreview(code);
      setTerminalLogs(prev => [...prev, `Launched Preview for ${name}`]);
    } else if (activeFile.language === 'javascript') {
      setTerminalLogs(prev => [...prev, `> node ${name}`]);
      const originalLog = console.log;
      console.log = (...args) => {
        const str = args.map(a => {
          if (a === null) return "null";
          if (a === undefined) return "undefined";
          if (typeof a === 'object') return JSON.stringify(a, null, 2);
          return String(a);
        }).join(' ');
        setTerminalLogs(prev => [...prev, str]);
        originalLog(...args);
      };

      try {
        new Function(code)();
        setTimeout(() => setTerminalLogs(prev => [...prev, 'Process exit 0']), 100);
      } catch (e: any) {
        setTerminalLogs(prev => [...prev, `Runtime Error: ${e.message}`]);
      }
      console.log = originalLog;
    } else if (activeFile.language === 'python') {
      setTerminalLogs(prev => [...prev, `> python3 ${name}`]);

      // Initialize Pyodide if needed
      if (!pyodideInstance) {
        setTerminalLogs(prev => [...prev, "Status: Initializing Pyodide environment..."]);
        try {
          if ((window as any).loadPyodide) {
            pyodideInstance = await (window as any).loadPyodide();
            // Load micropip for installing packages
            await pyodideInstance.loadPackage("micropip");
            setTerminalLogs(prev => [...prev, "Status: Pyodide + micropip ready."]);
          } else {
            throw new Error("Pyodide script missing");
          }
        } catch (err: any) {
          setTerminalLogs(prev => [...prev, `Error: ${err.message}`]);
          return;
        }
      }

      // Set up stdout for print()
      pyodideInstance.setStdout({
        batched: (str: string) => {
          if (str.trim()) setTerminalLogs(prev => [...prev, str]);
        }
      });

      // Set up stderr for errors
      pyodideInstance.setStderr({
        batched: (str: string) => {
          if (str.trim()) setTerminalLogs(prev => [...prev, `Error: ${str}`]);
        }
      });

      try {
        // Set up sys.stdin replacement for Python input()
        // Using browser prompt() for synchronous input

        // Set up the JavaScript function to handle input using browser prompt
        (window as any).pyodideGetInput = (promptText: string) => {
          console.log("pyodideGetInput called with:", promptText);
          // Log the prompt to terminal
          if (promptText) {
            setTerminalLogs(prev => [...prev, promptText]);
          }

          // Use browser's prompt dialog for input (synchronous)
          const result = window.prompt(promptText || "Enter input:");
          console.log("User input:", result);
          return result || "";
        };

        // Replace builtins.input directly - this is more reliable
        const inputSetupCode = `
        import builtins
        import js

        def _pyodide_input(prompt=''):
            return js.window.pyodideGetInput(str(prompt) if prompt else "Enter input:")

        builtins.input = _pyodide_input
        `;

        await pyodideInstance.runPythonAsync(inputSetupCode);


        // Pre-install commonly used packages if needed
        const setupCode = `
import sys
import js

# Store micropip reference for later use
_micropip = None

def _get_micropip():
    global _micropip
    if _micropip is None:
        import micropip
        _micropip = micropip
    return _micropip

# Helper to install packages on demand (call this from user code if needed)
def install_package(pkg_name):
    import asyncio
    mp = _get_micropip()
    asyncio.ensure_future(mp.install(pkg_name))

# Make install_package available globally
js.window.pyodideInstallPackage = install_package
`;
        await pyodideInstance.runPythonAsync(setupCode);

        // Set up matplotlib if needed (lazy load)
        const hasMatplotlib = code.includes('matplotlib') || code.includes('plt') || code.includes('pyplot');
        if (hasMatplotlib) {
          try {
            await pyodideInstance.loadPackage("matplotlib");
            const matplotlibSetup = `
import matplotlib
matplotlib.use('AGG')
import base64
from io import BytesIO

def _get_plot_base64():
    import matplotlib.pyplot as plt
    if plt.get_fignums():
        buf = BytesIO()
        plt.savefig(buf, format='png', dpi=100, bbox_inches='tight', facecolor='white')
        buf.seek(0)
        img_str = base64.b64encode(buf.read()).decode('utf-8')
        buf.close()
        plt.close('all')
        return img_str
    return None
`;
            await pyodideInstance.runPythonAsync(matplotlibSetup);
          } catch (e) {
            setTerminalLogs(prev => [...prev, `Warning: Could not load matplotlib: ${e}`]);
          }
        }

        // Run the code
        await pyodideInstance.runPythonAsync(code);

        // Check for plots after execution
        if (hasMatplotlib) {
          try {
            const plotData = await pyodideInstance.runPythonAsync("_get_plot_base64()");
            if (plotData) {
              const plotHtml = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; padding: 20px; background: white; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    img { max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.2); }
  </style>
</head>
<body>
  <img src="data:image/png;base64,${plotData}" />
</body>
</html>`;
              setHtmlPreview(plotHtml);
              setTerminalLogs(prev => [...prev, "[Matplotlib] Plot generated in preview"]);
            }
          } catch (e) {
            // No plots or error checking plots
          }
        }

        setTerminalLogs(prev => [...prev, "Process exit 0"]);
      } catch (e: any) {
        // Check if it's an import error and provide helpful message
        if (e.message && e.message.includes('No module named')) {
          const match = e.message.match(/No module named ['"]([^'"]+)['"]/);
          if (match) {
            const pkgName = match[1];
            setTerminalLogs(prev => [...prev, `Python Error: ${e.message}`]);
            setTerminalLogs(prev => [...prev, `Hint: Package '${pkgName}' may not be available in Pyodide. Try using micropip to install pure Python packages.`]);
          } else {
            setTerminalLogs(prev => [...prev, `Python Error: ${e.message}`]);
          }
        } else {
          setTerminalLogs(prev => [...prev, `Python Error: ${e.message}`]);
        }
      } finally {
        setIsWaitingForInput(false);
        inputResolverRef.current = null;
      }
    } else {
      setTerminalLogs(prev => [...prev, `Simulation for ${activeFile.language}: Executed ${name}`]);
    }
  };

  const startResizeSidebar = (e: React.MouseEvent) => {
    e.preventDefault();
    const handleMove = (me: MouseEvent) => setSidebarWidth(Math.max(180, Math.min(500, me.clientX)));
    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  const startResizeResults = (e: React.MouseEvent) => {
    e.preventDefault();
    const handleMove = (me: MouseEvent) => setResultsWidth(Math.max(250, Math.min(800, window.innerWidth - me.clientX)));
    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  const startResizeTerminal = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = terminalHeight;
    const handleMove = (me: MouseEvent) => {
      const delta = startY - me.clientY;
      setTerminalHeight(Math.max(100, Math.min(window.innerHeight - 200, startHeight + delta)));
    };
    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  const openFiles = items.filter(i => openFileIds.includes(i.id));

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden select-none">
      <div style={{ width: sidebarWidth }} className="flex-shrink-0 border-r border-zinc-800">
        <Sidebar
          items={items}
          activeFileId={activeFileId}
          onSelect={handleSelectFile}
          onCreate={handleCreate}
          onDelete={handleDelete}
          onRename={handleRename}
          onToggleFolder={(id) => setItems(prev => prev.map(i => i.id === id ? { ...i, isOpen: !i.isOpen } : i))}
          onImportFiles={handleImportFiles}
          onImportFolder={handleImportFolder}
          history={history}
        />
      </div>

      <div className="w-[2px] cursor-col-resize hover:bg-indigo-500 transition-colors z-50 bg-zinc-900" onMouseDown={startResizeSidebar} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <Toolbar
          openFiles={openFiles}
          activeFileId={activeFileId}
          onAction={handleAction}
          onRun={handleRun}
          onTabSelect={setActiveFileId}
          onTabClose={handleCloseTab}
          isLoading={isLoading}
          onToggleTerminal={() => setShowTerminal(prev => !prev)}
          isTerminalVisible={showTerminal}
          onToggleGenerator={() => setShowGenerator(prev => !prev)}
          isGeneratorVisible={showGenerator}
          isAutoRun={isAutoRun}
          onToggleAutoRun={() => setIsAutoRun(prev => !prev)}
        />

        {showGenerator && (
          <AICommandBar
            isLoading={isLoading}
            onGenerate={(prompt) => handleAction(AnalysisType.GENERATE, prompt)}
            onClose={() => setShowGenerator(false)}
          />
        )}

        <div className="flex-1 flex min-h-0">
          <div className="flex-1 flex flex-col relative min-w-0 overflow-hidden">
            {isDiffMode && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                <div className="bg-zinc-900 border border-zinc-800 rounded-lg flex items-center p-1 shadow-2xl">
                  <div className="px-3 py-1 text-[10px] font-bold text-zinc-400 uppercase">Comparison Mode</div>
                  <button onClick={() => setIsDiffMode(false)} className="px-3 py-1 text-[10px] text-red-400 font-bold hover:bg-red-400/10 rounded">Discard</button>
                  <button
                    onClick={() => {
                      if (!activeFileId) {
                        handleCreate('file', null, 'generated_code.js');
                      }
                      updateActiveContent(proposedContent);
                      setIsDiffMode(false);
                    }}
                    className="px-4 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded"
                  >
                    Accept Changes
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 min-h-0 bg-[#1e1e1e]">
              <Editor
                code={isDiffMode ? proposedContent : activeFile?.content || ''}
                originalCode={isDiffMode ? originalContent : undefined}
                onChange={(val) => !isDiffMode && updateActiveContent(val || '')}
                language={activeFile?.language || 'javascript'}
                showDiff={isDiffMode}
              />
            </div>

            <Terminal
              isVisible={showTerminal}
              height={terminalHeight}
              onResize={startResizeTerminal}
              logs={terminalLogs}
              htmlPreview={htmlPreview}
              onClear={() => setTerminalLogs([])}
              onClose={() => { setShowTerminal(false); setHtmlPreview(undefined); }}
              onInput={(input) => {
                // Log the input to terminal
                setTerminalLogs(prev => [...prev, `> ${input}`]);
                // Resolve the input promise
                if (inputResolverRef.current) {
                  inputResolverRef.current(input);
                }
              }}
              isWaitingForInput={isWaitingForInput}
            />
          </div>

          <div className="w-[2px] cursor-col-resize hover:bg-indigo-500 transition-colors z-50 bg-zinc-900" onMouseDown={startResizeResults} />

          <div style={{ width: resultsWidth }} className="flex-shrink-0 flex flex-col bg-zinc-950 overflow-hidden">
            <ResultsPanel
              result={result}
              isLoading={isLoading}
              onApplyFix={() => {
                if (result?.improvedCode) {
                  setOriginalContent(activeFile?.content || '');
                  setProposedContent(result.improvedCode);
                  setIsDiffMode(true);
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
