# CLAUDE.md

This file provides guidance when working with code in this repository.

## Repository Layout

```
.
├── app/                  # Extension source code & assets
│   ├── src/              # React components, content, background script
│   ├── manifest.json     # Manifest V3 configuration
│   ├── vite.config.ts    # Options/popup/background bundler
│   └── vite.config.content.ts # Content script bundler (IIFE)
├── context/              # Agent instruction context & design logs
│   ├── CLAUDE.md         # This instructions file
│   ├── DESIGN.md         # Active design token details (Mint Glassmorphic)
│   ├── LIQUID_CRYSTAL_DESIGN.md # Alternative experimental showcase
│   ├── SETUP.md          # Extension loading & API key configuration
│   ├── TEST_GUIDE.md     # Visual & behavioral checklist
│   └── UPDATE_SUMMARY.md # Issues fixed and visual changes
├── .gitignore            # Root-level git ignore rules
└── README.md             # Primary project documentation
```

## Project Overview

GitHub AI Assistant - A Chrome Browser Extension (Manifest V3) that adds an AI-powered chat assistant to GitHub repository pages. Users can ask questions about repos, issues, PRs, contributors, and tech stack.

**Tech Stack**: React 19, TypeScript, Vite, Tailwind CSS, Radix UI (shadcn), Lucide icons

## Build Commands

```bash
cd app

# Install dependencies
npm install

# Build extension for production (runs both vite configs)
npm run build

# Development mode (popup/options only - content script requires full build)
npm run dev

# Lint
npm run lint
```

## Testing the Extension

After building, load the extension in Chrome:
1. Navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `app/dist` folder

The extension should work on any GitHub repository page (e.g., `https://github.com/facebook/react`).

## Architecture

The extension has four main components that communicate via Chrome's message passing API:

### 1. Content Script (`src/content/content-script.tsx`)
- **Injected into**: All GitHub pages matching `https://github.com/*`
- **Purpose**: Renders the chat widget UI on GitHub pages
- **Build**: Must be built as IIFE format (not ES modules) due to Chrome content script limitations
- **Config**: `vite.config.content.ts` - separate build with `lib.formats: ['iife']`
- **Output**: `dist/content.js` (all dependencies inlined)

### 2. Background Service Worker (`src/background/service-worker.ts`)
- **Purpose**: Handles AI API calls (OpenAI, Anthropic, OpenRouter, or demo mode)
- **Message types**: `CHAT_REQUEST`, `TOGGLE_ASSISTANT`
- **Build**: ES module format
- **Output**: `dist/background.js`

### 3. Popup (`src/popup/App.tsx`)
- **Purpose**: UI shown when clicking the extension icon
- **Features**: Shows current settings, "Open Assistant" button, "Settings" link
- **Build**: ES module format
- **Output**: `dist/popup.js`, `popup.html`

### 4. Options Page (`src/options/App.tsx`)
- **Purpose**: Settings page for API keys, provider selection, auto-open preferences
- **Build**: ES module format
- **Output**: `dist/options.js`, `options.html`

## Critical Build Configuration

The extension uses **two separate Vite configurations** to handle different module formats:

1. **`vite.config.ts`**: Builds popup, options, and background (ES modules)
2. **`vite.config.content.ts`**: Builds content script as IIFE with all dependencies inlined

The build script runs both sequentially:
```json
"build": "tsc -b && vite build && vite build --config vite.config.content.ts"
```

**Why this matters**: Chrome content scripts cannot use ES module imports. If you modify the build config, ensure the content script remains IIFE format with `inlineDynamicImports: true`.

## Key Files and Directories

```
app/
├── src/
│   ├── background/service-worker.ts    # Handles AI API calls
│   ├── content/
│   │   ├── content-script.tsx          # Main content script entry
│   │   ├── content-styles.ts           # Inline styles for content script
│   │   └── github-scraper.ts           # Extracts repo data from GitHub DOM
│   ├── popup/App.tsx                   # Extension popup UI
│   ├── options/App.tsx                 # Settings page
│   ├── chat/
│   │   ├── ChatWidget.tsx              # Main chat interface
│   │   ├── ChatHeader.tsx              # Chat header with minimize/close
│   │   ├── MessageBubble.tsx           # Individual message display
│   │   ├── InputArea.tsx               # Message input field
│   │   └── SuggestionChips.tsx         # Quick action buttons
│   ├── components/ui/                  # 40+ shadcn components
│   ├── shared/types.ts                 # Shared TypeScript interfaces
│   ├── lib/utils.ts                    # Utility functions (cn, etc.)
│   └── hooks/use-mobile.ts             # Mobile detection hook
├── manifest.json                       # Extension manifest (copied to dist/)
├── vite.config.ts                      # Main build config
├── vite.config.content.ts              # Content script build config
└── dist/                               # Built extension (load in Chrome)
```

## Message Passing Flow

```
User clicks "Open Assistant" in popup
         ↓
Popup sends: { type: 'TOGGLE_ASSISTANT' }
         ↓
Background worker receives message
         ↓
Background forwards to active tab's content script
         ↓
Content script shows/hides chat widget
```

For chat messages:
```
User types message in chat widget
         ↓
Content script sends: { type: 'CHAT_REQUEST', payload: { message, repoContext, history } }
         ↓
Background worker calls AI API
         ↓
Background sends response back to content script
         ↓
Content script displays AI response
```

## GitHub Data Extraction

The `github-scraper.ts` module extracts repository context from the GitHub DOM:
- Owner, repo name, URL
- Description, stars, forks, language
- Topics, open issues/PRs count
- Contributors (from contributors page)
- Recent issues (from issues page)
- Page type detection (repo/issue/pr/other)

This context is sent with each chat request to provide the AI with repository information.

## Styling

- **Tailwind CSS**: Configured with shadcn theme in `tailwind.config.js`
- **Content Script Styles**: Inlined in `content-styles.ts` to avoid CSP issues
- **Components**: Use `cn()` utility from `lib/utils.ts` for conditional classes
- **Theme**: Supports light/dark mode via `next-themes`

## Common Development Tasks

### Adding a New UI Component
Use shadcn CLI (components already installed):
```bash
# Components are already added, but to add more:
npx shadcn@latest add [component-name]
```

### Modifying Content Script
After changes, always run full build (not `npm run dev`):
```bash
npm run build
```
Then reload the extension in Chrome.

### Debugging
- **Popup/Options**: Right-click extension icon → "Inspect popup"
- **Content Script**: Open DevTools on GitHub page, check Console for logs
- **Background Worker**: Go to `chrome://extensions/` → "Inspect views: service worker"

### Adding New Message Types
1. Add interface in `src/background/service-worker.ts`
2. Add handler in background worker's `onMessage` listener
3. Send message from popup/content script using `chrome.runtime.sendMessage()`

## Path Aliases

The project uses `@/` alias for imports:
```typescript
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { RepoContext } from '@/shared/types'
```

Configured in `vite.config.ts` and `tsconfig.json`.
