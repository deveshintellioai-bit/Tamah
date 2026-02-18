# Tamah UI/UX Overhaul Plan

## Issues to Fix

### 1. Code Insertion Not Working
- **Problem**: Generated code from chat cannot be inserted into editor
- **Solution**: Fix the onInsertCode callback chain and ensure proper state updates

### 2. File Management Missing
- **Problem**: Cannot create, rename, or delete files
- **Solution**: Add file explorer sidebar with context menus

### 3. Language Selector Hidden
- **Problem**: Language selector is inside dropdown, not visible
- **Solution**: Display languages as visible buttons/tabs in the chat panel

### 4. Resizable Panels Not Working
- **Problem**: Cannot drag to resize panels
- **Solution**: Implement proper resizable panel library (react-resizable-panels)

### 5. AI Action Buttons Not Working
- **Problem**: Optimize, Fix, Explain, Improve buttons don't respond
- **Solution**: Fix the API calls and ensure proper error handling

## New Architecture

### Layout Structure
```
┌─────────────────────────────────────────────────────────────┐
│  HEADER (Logo, Actions, Settings)                          │
├──────────┬──────────────────────────────┬───────────────────┤
│          │                              │                   │
│  FILE    │      CODE EDITOR             │   RIGHT PANEL     │
│  TREE    │      (Monaco)                │   (Resizable)     │
│  (15%)   │      (50%)                   │   (35%)           │
│          │                              │                   │
│  - New   │  ┌────────────────────────┐  │  ┌─────────────┐  │
│  - Rename│  │  Tabs (File1, File2..) │  │  │  Chat/AI    │  │
│  - Delete│  └────────────────────────┘  │  │  Panel      │  │
│          │  ┌────────────────────────┐  │  │  (Toggle)   │  │
│          │  │                        │  │  └─────────────┘  │
│          │  │   Monaco Editor        │  │  ┌─────────────┐  │
│          │  │                        │  │  │  Console/   │  │
│          │  │                        │  │  │  Preview    │  │
│          │  │                        │  │  │  (Toggle)   │  │
│          │  └────────────────────────┘  │  └─────────────┘  │
│          │  ┌────────────────────────┐  │                   │
│          │  │  AI Actions Toolbar    │  │                   │
│          │  │ [Optimize][Fix][Explain]│  │                   │
│          │  └────────────────────────┘  │                   │
├──────────┴──────────────────────────────┴───────────────────┤
│  STATUS BAR (Language, Encoding, Cursor Position)          │
└─────────────────────────────────────────────────────────────┘
```

## Component Changes

### 1. New FileExplorer Component
- Tree view of files
- Right-click context menu (New File, Rename, Delete)
- Drag and drop support
- File icons based on extension

### 2. Enhanced EditorPanel
- Proper file tabs with close buttons
- Tab reordering
- Unsaved changes indicator
- Breadcrumb navigation

### 3. Improved ChatPanel
- Language buttons displayed as horizontal scrollable list
- Better message styling
- Code block syntax highlighting
- Working insert buttons

### 4. RightPanel Redesign
- Toggle between Chat and AI Tools
- Toggle between Console and Preview
- Better visual separation

### 5. Resizable Implementation
- Use `react-resizable-panels` library
- Persist panel sizes to localStorage
- Min/Max width constraints
- Collapsible panels

## UI Enhancements

### Color Scheme (VS Code Dark+)
```css
--bg-primary: #1e1e1e
--bg-secondary: #252526
--bg-tertiary: #2d2d30
--bg-hover: #3c3c3c
--accent-blue: #007acc
--accent-green: #4ec9b0
--accent-yellow: #dcdcaa
--accent-red: #f48771
--accent-purple: #c586c0
--text-primary: #d4d4d4
--text-secondary: #9cdcfe
--border-color: #3e3e42
```

### Typography
- Font: 'Segoe UI', system-ui, sans-serif
- Code: 'Fira Code', 'Consolas', monospace
- Sizes: 12px (small), 14px (normal), 16px (large)

### Spacing
- 8px grid system
- Panel padding: 16px
- Button padding: 8px 16px
- Gap between elements: 8px or 16px

## Implementation Steps

1. Install react-resizable-panels
2. Create FileExplorer component
3. Redesign ChatPanel with visible language buttons
4. Fix EditorPanel file management
5. Fix AI action buttons
6. Implement proper resizable layout
7. Add status bar
8. Polish UI with new color scheme
9. Test all functionality
10. Add keyboard shortcuts

## File Structure
```
frontend/src/
├── components/
│   ├── FileExplorer/       # NEW
│   │   ├── FileTree.jsx
│   │   ├── FileItem.jsx
│   │   └── ContextMenu.jsx
│   ├── EditorPanel/
│   │   ├── index.jsx
│   │   ├── Tabs.jsx        # Enhanced
│   │   └── Toolbar.jsx     # Enhanced
│   ├── ChatPanel/          # REDESIGNED
│   │   ├── index.jsx
│   │   ├── LanguageBar.jsx # NEW
│   │   └── MessageList.jsx
│   ├── RightPanel/         # REDESIGNED
│   │   ├── index.jsx
│   │   ├── Console.jsx
│   │   └── Preview.jsx
│   ├── ResizableLayout.jsx # NEW
│   └── StatusBar.jsx       # NEW
├── hooks/
│   ├── useFiles.js         # NEW
│   ├── useResizable.js     # NEW
│   └── useAI.js            # NEW
├── context/
│   └── EditorContext.jsx   # NEW
└── App.jsx                 # REFACTORED
```

## Key Features After Overhaul

1. ✅ Drag-to-resize panels
2. ✅ Create/Rename/Delete files
3. ✅ Visible language selector
4. ✅ Working code insertion
5. ✅ Working AI action buttons
6. ✅ Collapsible side panels
7. ✅ Persistent layout settings
8. ✅ Better error handling
9. ✅ Keyboard shortcuts
10. ✅ Professional VS Code-like UI
