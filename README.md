# GitHub AI Assistant 🤖✨

A modern, high-performance **Chrome Browser Extension** (Manifest V3) that injects a context-aware AI chat assistant directly into GitHub repository pages. With a premium **Mint Gradient Glassmorphic** UI, this assistant scrapes real-time repository data, issues, pull requests, and contributors, and enables you to chat with OpenAI, Anthropic, Gemini, or OpenRouter models using your own API keys.

---

## 🌟 Key Features

- **Context-Aware Chat**: Automatically scans the GitHub repository you are currently viewing and feeds repository description, tech stack, issues, pull requests, and contributor lists into the AI context.
- **Premium Glassmorphic Design**: Clean and modern UI with frosted glass blur effects (`backdrop-filter: blur`), animated gradient headers, customized scrollbars, and fluid bounce animations.
- **Multi-Provider Support**: Configure and use your preferred AI endpoint:
  - **OpenAI** (e.g., `gpt-4o-mini`, `gpt-4o`)
  - **Anthropic** (e.g., `claude-3-5-sonnet-latest`, `claude-3-sonnet-20240229`)
  - **Google Gemini** (e.g., `gemini-2.5-flash`, `gemini-3.1-flash-lite`) via Google AI Studio
  - **OpenRouter** (e.g., free models like `google/gemini-2.0-flash-exp:free`)
  - **Demo Mode** (pre-built offline responses for easy testing)
- **Local API Key Storage**: Your keys are saved locally via `chrome.storage.sync` and are never shared or sent to any third-party analytics servers.
- **Seamless GitHub Integration**: Custom event propagation handlers prevent keystrokes in the chat widget from triggering GitHub's keyboard shortcuts (like opening search with `/`).

---

## 🏗️ Architecture

The extension is designed around four decoupled subsystems that communicate asynchronously via the `chrome.runtime` and `chrome.tabs` messaging protocols.

```mermaid
graph TD
    subgraph Browser Context
        A[Extension Icon / Popup] -->|TOGGLE_ASSISTANT| B(Background Service Worker)
        C[Options Page / Settings] -->|Reads/Writes settings| D[(chrome.storage.sync)]
    end

    subgraph Active GitHub Tab
        B -->|TOGGLE_ASSISTANT| E[Content Script / Chat Widget]
        E -->|Scrapes DOM| F[GitHub Scraper]
        E -->|CHAT_REQUEST| B
    end

    subgraph External
        B -->|AI Chat Completion Request| G[AI Provider APIs]
        G -.->|AI Response| B
        B -.->|Success/Error response| E
    end

    classDef default fill:#f9f9f9,stroke:#e1e1e1,stroke-width:2px;
    classDef highlight fill:#eefcf3,stroke:#18a058,stroke-width:2px;
    classDef storage fill:#eefcfc,stroke:#00f5ff,stroke-width:2px;
    class E,F,B highlight;
    class D storage;
```

### Components:
1. **Content Script ([content-script.tsx](file:///E:/vraj/Projects/gitassist/app/src/content/content-script.tsx))**:
   - Injected on all pages matching `https://github.com/*`.
   - Renders the floating chat assistant interface inside a Shadow DOM, shielding it from GitHub's native stylesheets.
2. **Background Service Worker ([service-worker.ts](file:///E:/vraj/Projects/gitassist/app/src/background/service-worker.ts))**:
   - Manages the extension lifecycle, monitors tab transitions, and acts as the secure proxy for AI provider network requests.
3. **Popup Interface ([App.tsx](file:///E:/vraj/Projects/gitassist/app/src/popup/App.tsx))**:
   - Simple entry point displayed when clicking the extension icon. Contains a quick toggle to open the assistant and a link to settings.
4. **Options Page ([App.tsx](file:///E:/vraj/Projects/gitassist/app/src/options/App.tsx))**:
   - Configuration dashboard to select provider endpoints, input API keys, choose specific models, and toggle auto-open preferences.

---

## 🛠️ Tech Stack & Build System

- **Framework**: React 19, TypeScript
- **Styling**: Tailwind CSS v3 (used on configuration pages), Radix UI (accessible primitives via shadcn), Lucide Icons
- **Bundler**: Vite v7
- **Extension Standard**: Manifest V3

### ⚠️ Chrome Extension Build Constraints
Chrome content scripts **cannot use ES modules**; they must be classic Javascript or bundled as an **Immediately Invoked Function Expression (IIFE)**. Conversely, background service workers and configuration views are best suited for modern ES module splits. 

To satisfy both specifications, this project uses a **dual-Vite configuration** built sequentially:
1. [vite.config.ts](file:///E:/vraj/Projects/gitassist/app/vite.config.ts): Compiles the Popup, Options page, and Background service worker into standard ES Modules.
2. [vite.config.content.ts](file:///E:/vraj/Projects/gitassist/app/vite.config.content.ts): Compiles the Content Script as an IIFE with all dependencies (React, components, styling) fully inlined into a single `content.js` bundle.

The final bundle script is executed as:
```bash
npm run build
# Runs: node scripts/generate-icons.mjs && tsc -b && vite build && vite build --config vite.config.content.ts
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) (v20+ recommended) and `npm` installed.

### Setup and Build Instructions

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/github-ai-assistant.git
   cd github-ai-assistant/app
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Generate Assets and Build**
   ```bash
   npm run build
   ```
   This generates the production extension code inside the `app/dist/` directory.

### Loading the Extension in Google Chrome

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle switch in the upper-right corner.
3. Click the **Load unpacked** button in the top-left.
4. Select the `app/dist/` folder from this repository.
5. The **GitHub AI Assistant** will now appear in your list of loaded extensions!

---

## ⚙️ Configuration

1. Click the puzzle icon in Chrome and click **GitHub AI Assistant** to open the popup.
2. Click **Settings** (or right-click the extension icon and select "Options").
3. Choose your **AI Provider** (e.g., OpenAI, Anthropic, Gemini, or OpenRouter).
4. Enter your API key (leave blank if you just want to test in **Demo** mode).
5. (Optional) Customize the target model. If left blank, the extension defaults to:
   - OpenAI: `gpt-4o-mini`
   - Anthropic: `claude-3-sonnet-20240229`
   - Gemini: `gemini-3.1-flash-lite`
   - OpenRouter: `google/gemini-2.0-flash-001`
6. Click **Save Settings**. Go to any GitHub repo page (e.g., `https://github.com/facebook/react`), refresh the page, and click the floating icon to start chatting!

---

## 📂 Repository Structure

```
github-ai-assistant/
├── app/                                 # Extension project directory
│   ├── src/
│   │   ├── background/
│   │   │   ├── service-worker.ts        # AI API calls proxy & routing
│   │   │   └── github-api.ts            # GitHub REST API integrations
│   │   ├── content/
│   │   │   ├── content-script.tsx       # Injected assistant widget
│   │   │   ├── content-styles.ts        # Mint glassmorphic styles
│   │   │   └── github-scraper.ts        # DOM context parser
│   │   ├── chat/
│   │   │   ├── ChatWidget.tsx           # Floating chat viewport
│   │   │   ├── InputArea.tsx            # Prevent keypress leaks, message input
│   │   │   └── MessageBubble.tsx        # Responsive markdown messages
│   │   ├── popup/                       # Popover toolbar UI
│   │   ├── options/                     # Settings configuration panel
│   │   ├── shared/                      # Message formats & TS interfaces
│   │   └── lib/                         # Utility logic
│   ├── manifest.json                    # Extension manifest definitions
│   ├── vite.config.ts                   # Main Vite config (ESM)
│   ├── vite.config.content.ts           # Content Script config (IIFE)
│   └── scripts/                         # Build scripts (icon generators)
└── context/                             # Developer instructions & design references
```

---

## 🔒 Security & Privacy

- **No Remote Database**: The extension does not record, sell, or proxy your conversations or keys to external analytical trackers.
- **Direct API Communication**: Background requests are initiated directly from your browser runtime to the chosen provider's official endpoint (e.g., `api.openai.com` or `api.anthropic.com`).
- **No Keystroke Leaks**: Keystrokes inside the assistant search bar are contained within the widget scope and are not broadcast to GitHub's global page listeners.
