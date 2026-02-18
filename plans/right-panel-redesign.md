# Right Panel Redesign Plan for Tamah Code Editor

## Current Issues Analysis

### 1. Layout Problems
- **ChatPanel** and **RightPanel** are crammed together vertically with minimal visual separation
- The tab bar in RightPanel only shows "Terminal" and "Live Preview" toggle, creating confusion
- When Live Preview is enabled, it takes 50% of the space, making Terminal cramped
- Visual hierarchy is unclear - borders are inconsistent, spacing feels random
- The gradient header in ChatPanel feels dated and unprofessional

### 2. Color Scheme Issues
- Current palette uses harsh VS Code dark colors (`#1e1e1e`, `#252526`)
- The blue accent (`#007acc`) is too bright and clinical
- Poor contrast in some areas makes text hard to read
- Terminal black (`#0c0c0c`) is too harsh against the dark gray background
- Emoji usage (🤖, ⚡, 🐛) feels unprofessional for a code editor

### 3. Component Structure Issues
- ChatPanel has too many responsibilities (language dropdown, AI actions, chat interface)
- RightPanel tries to handle both Terminal and Preview in a confusing tab system
- No clear separation between different functional areas

---

## Proposed Solution

### New Color Palette: "Tamah Night" (Inspired by Catppuccin Mocha)

A soothing, professional dark theme with soft blue-gray tones:

```css
/* ===== TAMAH NIGHT COLOR PALETTE ===== */
:root {
  /* Base Colors - Soft Blue-Gray Foundation */
  --bg-primary: #1e1e2e;        /* Deep blue-gray background */
  --bg-secondary: #252537;      /* Slightly lighter for panels */
  --bg-tertiary: #313244;       /* Elevated surfaces */
  --bg-hover: #3e3e5c;          /* Hover states */
  --bg-active: #45475a;         /* Active/selected states */
  --bg-elevated: #2a2a3c;       /* Cards, dropdowns */
  
  /* Surface Colors */
  --surface-default: #242438;
  --surface-hover: #2d2d44;
  --surface-active: #363650;
  
  /* Text Colors - High Contrast but Soft */
  --text-primary: #cdd6f4;      /* Primary text - soft white with blue tint */
  --text-secondary: #a6adc8;    /* Secondary text - muted lavender-gray */
  --text-muted: #6c7086;        /* Disabled/placeholder text */
  --text-inverse: #1e1e2e;      /* Text on accent backgrounds */
  
  /* Accent Colors - Muted & Harmonious */
  --accent-blue: #89b4fa;       /* Soft sky blue */
  --accent-blue-hover: #b4befe; /* Lighter blue for hover */
  --accent-blue-dim: #1e3a5f;   /* Dark blue for backgrounds */
  
  --accent-green: #a6e3a1;      /* Soft mint green */
  --accent-green-hover: #b9f0b5;/* Lighter green */
  --accent-green-dim: #2d4a3e;  /* Dark green for backgrounds */
  
  --accent-purple: #cba6f7;     /* Soft lavender */
  --accent-purple-hover: #d8b4fe;/* Lighter purple */
  --accent-purple-dim: #3d2a50; /* Dark purple for backgrounds */
  
  --accent-pink: #f5c2e7;       /* Soft pink */
  --accent-pink-dim: #4a2d40;   /* Dark pink for backgrounds */
  
  --accent-yellow: #f9e2af;     /* Soft cream yellow */
  --accent-yellow-dim: #4a4020; /* Dark yellow for backgrounds */
  
  --accent-orange: #fab387;     /* Soft peach */
  --accent-orange-dim: #4a3020; /* Dark orange for backgrounds */
  
  --accent-red: #f38ba8;        /* Soft rose red */
  --accent-red-hover: #f5a3b8;  /* Lighter red */
  --accent-red-dim: #4a1e2e;    /* Dark red for backgrounds */
  
  --accent-cyan: #89dceb;       /* Soft cyan */
  --accent-teal: #94e2d5;       /* Soft teal */
  
  /* Border Colors */
  --border-color: #313244;      /* Subtle borders */
  --border-light: #45475a;      /* Lighter borders */
  --border-focus: #585b70;      /* Focus state borders */
  
  /* Shadow Colors */
  --shadow-sm: rgba(0, 0, 0, 0.2);
  --shadow-md: rgba(0, 0, 0, 0.3);
  --shadow-lg: rgba(0, 0, 0, 0.4);
  --shadow-glow: rgba(137, 180, 250, 0.15); /* Soft blue glow */
  
  /* Terminal Specific */
  --terminal-bg: #181825;       /* Darker blue-black for terminal */
  --terminal-prompt: #a6e3a1;   /* Mint green for prompt */
  
  /* Scrollbar */
  --scrollbar-thumb: #45475a;
  --scrollbar-track: #1e1e2e;
  
  /* Selection */
  --selection-bg: rgba(137, 180, 250, 0.3);
  --selection-border: #89b4fa;
}
```

### Layout Redesign

#### Option A: Unified Tab System (Recommended)

Combine Chat, Terminal, and Preview into a single tab bar with clear icons:

```
┌─────────────────────────────────────┐
│  💬 Chat  │  🖥️ Terminal  │  👁️ Preview  │  ← Clean tab bar
├─────────────────────────────────────┤
│                                     │
│         [Active Panel Content]      │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

**Benefits:**
- Clear, predictable navigation
- Each panel gets full height when active
- No awkward 50/50 splits
- Professional appearance

#### Option B: Split with Better Visual Hierarchy

If keeping the vertical split, improve it:

```
┌─────────────────────────────────────┐
│  🤖 AI Assistant        [Lang ▼]   │  ← Clean header
├─────────────────────────────────────┤
│  [Quick Actions: Optimize Fix ...]  │
├─────────────────────────────────────┤
│                                     │
│         Chat Messages               │
│                                     │
├─────────────────────────────────────┤  ← Clear divider
│  🖥️ Terminal  │  👁️ Preview [toggle]│  ← Secondary tabs
├─────────────────────────────────────┤
│         Terminal/Preview            │
│                                     │
└─────────────────────────────────────┘
```

### Component Structure Recommendations

#### 1. New `RightPanelTabs` Component
Create a unified tab navigation component:

```jsx
// components/RightPanelTabs.jsx
const TABS = [
  { id: 'chat', label: 'Assistant', icon: MessageSquare },
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'preview', label: 'Preview', icon: Eye },
];

export default function RightPanelTabs({ activeTab, onTabChange }) {
  // Clean, minimal tab bar with Lucide icons
}
```

#### 2. Refactored `ChatPanel`
- Remove language dropdown from header (move to input area or settings)
- Replace emoji with Lucide icons
- Cleaner message bubbles with better spacing
- Collapsible quick actions bar

#### 3. Refactored `TerminalPanel`
- Extract from RightPanel into standalone component
- Cleaner input line styling
- Better scrollback visualization

#### 4. Refactored `PreviewPanel`
- Extract from RightPanel into standalone component
- Device toggle as icon buttons
- Cleaner iframe container

### Visual Improvements

#### 1. Typography
```css
/* Use Inter or similar modern font */
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;

/* Consistent sizing scale */
--text-xs: 11px;
--text-sm: 12px;
--text-base: 13px;
--text-md: 14px;
--text-lg: 16px;
```

#### 2. Spacing System
```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
```

#### 3. Border Radius Scale
```css
--radius-sm: 4px;
--radius-md: 6px;
--radius-lg: 8px;
--radius-xl: 12px;
```

#### 4. Shadows (Soft and Subtle)
```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.25);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
--shadow-inset: inset 0 1px 2px rgba(0, 0, 0, 0.2);
```

### Icon System

Replace all emoji with Lucide icons for a professional look:

| Current | Replacement | Icon |
|---------|-------------|------|
| 🤖 | AI Assistant | `Bot` |
| ⚡ | Optimize | `Zap` |
| 🐛 | Fix Bugs | `Bug` |
| 📖 | Explain | `BookOpen` |
| ✨ | Improve | `Sparkles` |
| 📟 | Terminal | `Terminal` |
| 👁️ | Preview | `Eye` |
| 💻 | Desktop | `Monitor` |
| 📱 | Mobile | `Smartphone` |
| ▶ | Run | `Play` |
| 📝 | Insert | `FilePlus` |
| 📋 | Copy | `Copy` |

### Implementation Priority

1. **Phase 1: Color Palette**
   - Update CSS variables in `index.css`
   - Test contrast and readability

2. **Phase 2: Layout Structure**
   - Implement unified tab system
   - Create new `RightPanelTabs` component

3. **Phase 3: Component Refactoring**
   - Refactor ChatPanel
   - Extract TerminalPanel
   - Extract PreviewPanel

4. **Phase 4: Polish**
   - Replace emoji with icons
   - Fine-tune spacing and shadows
   - Add subtle animations

---

## Mermaid Diagram: New Component Structure

```mermaid
graph TD
    A[App] --> B[ResizablePanelGroup]
    B --> C[FileExplorer]
    B --> D[EditorPanel]
    B --> E[RightPanelContainer]
    
    E --> F[RightPanelTabs]
    E --> G[PanelContent]
    
    G --> H{Active Tab}
    H -->|chat| I[ChatPanel]
    H -->|terminal| J[TerminalPanel]
    H -->|preview| K[PreviewPanel]
    
    I --> I1[ChatHeader]
    I --> I2[QuickActions]
    I --> I3[MessageList]
    I --> I4[ChatInput]
    
    J --> J1[TerminalOutput]
    J --> J2[TerminalInput]
    
    K --> K1[PreviewToolbar]
    K --> K2[PreviewFrame]
```

---

## CSS Variables Quick Reference

For easy copy-paste into `index.css`:

```css
/* ===== TAMAH NIGHT COLOR PALETTE ===== */
:root {
  /* Base Colors */
  --bg-primary: #1e1e2e;
  --bg-secondary: #252537;
  --bg-tertiary: #313244;
  --bg-hover: #3e3e5c;
  --bg-active: #45475a;
  --bg-elevated: #2a2a3c;
  
  /* Text Colors */
  --text-primary: #cdd6f4;
  --text-secondary: #a6adc8;
  --text-muted: #6c7086;
  --text-inverse: #1e1e2e;
  
  /* Accent Colors */
  --accent-blue: #89b4fa;
  --accent-blue-hover: #b4befe;
  --accent-blue-dim: #1e3a5f;
  
  --accent-green: #a6e3a1;
  --accent-green-hover: #b9f0b5;
  --accent-green-dim: #2d4a3e;
  
  --accent-purple: #cba6f7;
  --accent-purple-hover: #d8b4fe;
  --accent-purple-dim: #3d2a50;
  
  --accent-pink: #f5c2e7;
  --accent-pink-dim: #4a2d40;
  
  --accent-yellow: #f9e2af;
  --accent-yellow-dim: #4a4020;
  
  --accent-orange: #fab387;
  --accent-orange-dim: #4a3020;
  
  --accent-red: #f38ba8;
  --accent-red-hover: #f5a3b8;
  --accent-red-dim: #4a1e2e;
  
  --accent-cyan: #89dceb;
  --accent-teal: #94e2d5;
  
  /* Borders */
  --border-color: #313244;
  --border-light: #45475a;
  --border-focus: #585b70;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.25);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
  
  /* Terminal */
  --terminal-bg: #181825;
  --terminal-prompt: #a6e3a1;
  
  /* Scrollbar */
  --scrollbar-thumb: #45475a;
  --scrollbar-track: #1e1e2e;
  
  /* Selection */
  --selection-bg: rgba(137, 180, 250, 0.25);
}
```

---

## Summary
</thinking>

The user wants me to redesign the right panel UI for the Tamah code editor. Let me analyze the current state and create a comprehensive plan.

<read_file>
<args>
  <file>
    <path>frontend/src/components/RightPanel.jsx</path>
  </file>
  <file>
    <path>frontend/src/components/ChatPanel.jsx</path>
  </file>
  <file>
    <path>frontend/src/index.css</path>
  </file>
</args>
</read_file>

Now let me read the App.jsx to understand the overall layout:

<read_file>
<args>
  <file>
    <path>frontend/src/App.jsx</path>
  </file>
</args>
</read_file>

Now I have a good understanding of the current structure. Let me create a comprehensive redesign plan.

<update_todo_list>
<args>
  <todos>[x] Analyze current right panel issues
[x] Design new soothing color palette
[x] Create layout mockup/description for professional right panel
[x] Provide CSS variable recommendations
[x] Suggest component restructuring</todos>
</args>
</update_todo_list>

<write_to_file>
<args>
  <path>plans/right-panel-redesign.md</path>
  <content># Right Panel Redesign Plan for Tamah Code Editor

## Current Issues Analysis

### 1. Layout Problems
- **ChatPanel** and **RightPanel** are crammed together vertically with minimal visual separation
- The tab bar in RightPanel only shows "Terminal" and "Live Preview" toggle, creating confusion
- When Live Preview is enabled, it takes 50% of the space, making Terminal cramped
- Visual hierarchy is unclear - borders are inconsistent, spacing feels random
- The gradient header in ChatPanel feels dated and unprofessional

### 2. Color Scheme Issues
- Current palette uses harsh VS Code dark colors (`#1e1e1e`, `#252526`)
- The blue accent (`#007acc`) is too bright and clinical
- Poor contrast in some areas makes text hard to read
- Terminal black (`#0c0c0c`) is too harsh against the dark gray background
- Emoji usage (🤖, ⚡, 🐛) feels unprofessional for a code editor

### 3. Component Structure Issues
- ChatPanel has too many responsibilities (language dropdown, AI actions, chat interface)
- RightPanel tries to handle both Terminal and Preview in a confusing tab system
- No clear separation between different functional areas

---

## Proposed Solution

### New Color Palette: "Tamah Night" (Inspired by Catppuccin Mocha)

A soothing, professional dark theme with soft blue-gray tones:

```css
/* ===== TAMAH NIGHT COLOR PALETTE ===== */
:root {
  /* Base Colors - Soft Blue-Gray Foundation */
  --bg-primary: #1e1e2e;        /* Deep blue-gray background */
  --bg-secondary: #252537;      /* Slightly lighter for panels */
  --bg-tertiary: #313244;       /* Elevated surfaces */
  --bg-hover: #3e3e5c;          /* Hover states */
  --bg-active: #45475a;         /* Active/selected states */
  --bg-elevated: #2a2a3c;       /* Cards, dropdowns */
  
  /* Surface Colors */
  --surface-default: #242438;
  --surface-hover: #2d2d44;
  --surface-active: #363650;
  
  /* Text Colors - High Contrast but Soft */
  --text-primary: #cdd6f4;      /* Primary text - soft white with blue tint */
  --text-secondary: #a6adc8;    /* Secondary text - muted lavender-gray */
  --text-muted: #6c7086;        /* Disabled/placeholder text */
  --text-inverse: #1e1e2e;      /* Text on accent backgrounds */
  
  /* Accent Colors - Muted & Harmonious */
  --accent-blue: #89b4fa;       /* Soft sky blue */
  --accent-blue-hover: #b4befe; /* Lighter blue for hover */
  --accent-blue-dim: #1e3a5f;   /* Dark blue for backgrounds */
  
  --accent-green: #a6e3a1;      /* Soft mint green */
  --accent-green-hover: #b9f0b5;/* Lighter green */
  --accent-green-dim: #2d4a3e;  /* Dark green for backgrounds */
  
  --accent-purple: #cba6f7;     /* Soft lavender */
  --accent-purple-hover: #d8b4fe;/* Lighter purple */
  --accent-purple-dim: #3d2a50; /* Dark purple for backgrounds */
  
  --accent-pink: #f5c2e7;       /* Soft pink */
  --accent-pink-dim: #4a2d40;   /* Dark pink for backgrounds */
  
  --accent-yellow: #f9e2af;     /* Soft cream yellow */
  --accent-yellow-dim: #4a4020; /* Dark yellow for backgrounds */
  
  --accent-orange: #fab387;     /* Soft peach */
  --accent-orange-dim: #4a3020; /* Dark orange for backgrounds */
  
  --accent-red: #f38ba8;        /* Soft rose red */
  --accent-red-hover: #f5a3b8;  /* Lighter red */
  --accent-red-dim: #4a1e2e;    /* Dark red for backgrounds */
  
  --accent-cyan: #89dceb;       /* Soft cyan */
  --accent-teal: #94e2d5;       /* Soft teal */
  
  /* Border Colors */
  --border-color: #313244;      /* Subtle borders */
  --border-light: #45475a;      /* Lighter borders */
  --border-focus: #585b70;      /* Focus state borders */
  
  /* Shadow Colors */
  --shadow-sm: rgba(0, 0, 0, 0.2);
  --shadow-md: rgba(0, 0, 0, 0.3);
  --shadow-lg: rgba(0, 0, 0, 0.4);
  --shadow-glow: rgba(137, 180, 250, 0.15); /* Soft blue glow */
  
  /* Terminal Specific */
  --terminal-bg: #181825;       /* Darker blue-black for terminal */
  --terminal-prompt: #a6e3a1;   /* Mint green for prompt */
  
  /* Scrollbar */
  --scrollbar-thumb: #45475a;
  --scrollbar-track: #1e1e2e;
  
  /* Selection */
  --selection-bg: rgba(137, 180, 250, 0.3);
  --selection-border: #89b4fa;
}
```

### Layout Redesign

#### Option A: Unified Tab System (Recommended)

Combine Chat, Terminal, and Preview into a single tab bar with clear icons:

```
┌─────────────────────────────────────┐
│  💬 Chat  │  🖥️ Terminal  │  👁️ Preview  │  ← Clean tab bar
├─────────────────────────────────────┤
│                                     │
│         [Active Panel Content]      │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

**Benefits:**
- Clear, predictable navigation
- Each panel gets full height when active
- No awkward 50/50 splits
- Professional appearance

#### Option B: Split with Better Visual Hierarchy

If keeping the vertical split, improve it:

```
┌─────────────────────────────────────┐
│  🤖 AI Assistant        [Lang ▼]   │  ← Clean header
├─────────────────────────────────────┤
│  [Quick Actions: Optimize Fix ...]  │
├─────────────────────────────────────┤
│                                     │
│         Chat Messages               │
│                                     │
├─────────────────────────────────────┤  ← Clear divider
│  🖥️ Terminal  │  👁️ Preview [toggle]│  ← Secondary tabs
├─────────────────────────────────────┤
│         Terminal/Preview            │
│                                     │
└─────────────────────────────────────┘
```

### Component Structure Recommendations

#### 1. New `RightPanelTabs` Component
Create a unified tab navigation component:

```jsx
// components/RightPanelTabs.jsx
const TABS = [
  { id: 'chat', label: 'Assistant', icon: MessageSquare },
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'preview', label: 'Preview', icon: Eye },
];

export default function RightPanelTabs({ activeTab, onTabChange }) {
  // Clean, minimal tab bar with Lucide icons
}
```

#### 2. Refactored `ChatPanel`
- Remove language dropdown from header (move to input area or settings)
- Replace emoji with Lucide icons
- Cleaner message bubbles with better spacing
- Collapsible quick actions bar

#### 3. Refactored `TerminalPanel`
- Extract from RightPanel into standalone component
- Cleaner input line styling
- Better scrollback visualization

#### 4. Refactored `PreviewPanel`
- Extract from RightPanel into standalone component
- Device toggle as icon buttons
- Cleaner iframe container

### Visual Improvements

#### 1. Typography
```css
/* Use Inter or similar modern font */
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;

/* Consistent sizing scale */
--text-xs: 11px;
--text-sm: 12px;
--text-base: 13px;
--text-md: 14px;
--text-lg: 16px;
```

#### 2. Spacing System
```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
```

#### 3. Border Radius Scale
```css
--radius-sm: 4px;
--radius-md: 6px;
--radius-lg: 8px;
--radius-xl: 12px;
```

#### 4. Shadows (Soft and Subtle)
```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.25);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
--shadow-inset: inset 0 1px 2px rgba(0, 0, 0, 0.2);
```

### Icon System

Replace all emoji with Lucide icons for a professional look:

| Current | Replacement | Icon |
|---------|-------------|------|
| 🤖 | AI Assistant | `Bot` |
| ⚡ | Optimize | `Zap` |
| 🐛 | Fix Bugs | `Bug` |
| 📖 | Explain | `BookOpen` |
| ✨ | Improve | `Sparkles` |
| 📟 | Terminal | `Terminal` |
| 👁️ | Preview | `Eye` |
| 💻 | Desktop | `Monitor` |
| 📱 | Mobile | `Smartphone` |
| ▶ | Run | `Play` |
| 📝 | Insert | `FilePlus` |
| 📋 | Copy | `Copy` |

### Implementation Priority

1. **Phase 1: Color Palette**
   - Update CSS variables in `index.css`
   - Test contrast and readability

2. **Phase 2: Layout Structure**
   - Implement unified tab system
   - Create new `RightPanelTabs` component

3. **Phase 3: Component Refactoring**
   - Refactor ChatPanel
   - Extract TerminalPanel
   - Extract PreviewPanel

4. **Phase 4: Polish**
   - Replace emoji with icons
   - Fine-tune spacing and shadows
   - Add subtle animations

---

## Mermaid Diagram: New Component Structure

```mermaid
graph TD
    A[App] --> B[ResizablePanelGroup]
    B --> C[FileExplorer]
    B --> D[EditorPanel]
    B --> E[RightPanelContainer]
    
    E --> F[RightPanelTabs]
    E --> G[PanelContent]
    
    G --> H{Active Tab}
    H -->|chat| I[ChatPanel]
    H -->|terminal| J[TerminalPanel]
    H -->|preview| K[PreviewPanel]
    
    I --> I1[ChatHeader]
    I --> I2[QuickActions]
    I --> I3[MessageList]
    I --> I4[ChatInput]
    
    J --> J1[TerminalOutput]
    J --> J2[TerminalInput]
    
    K --> K1[PreviewToolbar]
    K --> K2[PreviewFrame]
```

---

## CSS Variables Quick Reference

For easy copy-paste into `index.css`:

```css
/* ===== TAMAH NIGHT COLOR PALETTE ===== */
:root {
  /* Base Colors */
  --bg-primary: #1e1e2e;
  --bg-secondary: #252537;
  --bg-tertiary: #313244;
  --bg-hover: #3e3e5c;
  --bg-active: #45475a;
  --bg-elevated: #2a2a3c;
  
  /* Text Colors */
  --text-primary: #cdd6f4;
  --text-secondary: #a6adc8;
  --text-muted: #6c7086;
  --text-inverse: #1e1e2e;
  
  /* Accent Colors */
  --accent-blue: #89b4fa;
  --accent-blue-hover: #b4befe;
  --accent-blue-dim: #1e3a5f;
  
  --accent-green: #a6e3a1;
  --accent-green-hover: #b9f0b5;
  --accent-green-dim: #2d4a3e;
  
  --accent-purple: #cba6f7;
  --accent-purple-hover: #d8b4fe;
  --accent-purple-dim: #3d2a50;
  
  --accent-pink: #f5c2e7;
  --accent-pink-dim: #4a2d40;
  
  --accent-yellow: #f9e2af;
  --accent-yellow-dim: #4a4020;
  
  --accent-orange: #fab387;
  --accent-orange-dim: #4a3020;
  
  --accent-red: #f38ba8;
  --accent-red-hover: #f5a3b8;
  --accent-red-dim: #4a1e2e;
  
  --accent-cyan: #89dceb;
  --accent-teal: #94e2d5;
  
  /* Borders */
  --border-color: #313244;
  --border-light: #45475a;
  --border-focus: #585b70;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.25);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
  
  /* Terminal */
  --terminal-bg: #181825;
  --terminal-prompt: #a6e3a1;
  
  /* Scrollbar */
  --scrollbar-thumb: #45475a;
  --scrollbar-track: #1e1e2e;
  
  /* Selection */
  --selection-bg: rgba(137, 180, 250, 0.25);
}
```

---

## Summary

This redesign addresses all current issues:

1. **Cleaner Layout**: Unified tab system eliminates cramped feeling
2. **Professional Colors**: Soft blue-gray palette reduces eye strain
3. **Better Organization**: Clear separation of concerns in components
4. **Polished Details**: Consistent spacing, proper icons, subtle shadows

The new design maintains functionality while dramatically improving the user experience and visual appeal.
</content>
</args>
</write_to_file>

Now let me update the todo list and provide a summary to the user.

This redesign addresses all current issues:

1. **Cleaner Layout**: Unified tab system eliminates cramped feeling
2. **Professional Colors**: Soft blue-gray palette reduces eye strain
3. **Better Organization**: Clear separation of concerns in components
4. **Polished Details**: Consistent spacing, proper icons, subtle shadows

The new design maintains functionality while dramatically improving the user experience and visual appeal.
