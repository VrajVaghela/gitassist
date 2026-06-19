# GitHub AI Assistant - Setup Guide

## What Was Fixed

1. **API Key Validation**: Fixed logic that incorrectly allowed OpenRouter without an API key
2. **Error Messages**: Clearer error messages when API key is missing
3. **Default Model**: Updated to use `google/gemini-2.0-flash-exp:free` for OpenRouter
4. **UI Clarity**: Removed confusing "Optional for free models" text

## How to Install

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `E:\vraj\Projects\gitassist\app\dist` folder
5. The extension should appear in your extensions list

### 2. Configure API Key

**Option A: Use OpenRouter (Recommended - Free Models Available)**
1. Click the extension icon in Chrome toolbar
2. Click **Settings**
3. Select **OpenRouter** as provider
4. Get a free API key from [openrouter.ai/keys](https://openrouter.ai/keys)
5. Paste your API key
6. Leave model blank (uses default: `google/gemini-2.0-flash-exp:free`)
7. Click **Save Settings**

**Option B: Use OpenAI**
1. Select **OpenAI** as provider
2. Enter your OpenAI API key
3. Optionally specify model (default: `gpt-4o-mini`)
4. Click **Save Settings**

**Option C: Use Anthropic**
1. Select **Anthropic** as provider
2. Enter your Anthropic API key
3. Optionally specify model (default: `claude-3-sonnet-20240229`)
4. Click **Save Settings**

**Option D: Demo Mode (No API Key Required)**
1. Select **Demo** as provider
2. Click **Save Settings**
3. Note: Demo mode provides pre-built responses, not real AI analysis

### 3. Test the Extension

1. Navigate to any GitHub repository (e.g., `https://github.com/facebook/react`)
2. Click the extension icon
3. Click **Open Assistant**
4. A chat widget should appear on the page
5. Try asking questions like:
   - "What is this repository about?"
   - "Show me the open issues"
   - "Who are the main contributors?"
   - "What's the tech stack?"

## Features

- **Repository Analysis**: Automatically extracts repo metadata (stars, forks, language, topics)
- **Issue Tracking**: View and analyze open issues
- **Contributor Insights**: See top contributors
- **AI-Powered Responses**: Get intelligent answers about the repository
- **Multiple AI Providers**: Choose between OpenAI, Anthropic, OpenRouter, or Demo mode
- **Auto-Open**: Option to automatically open assistant on repository pages

## Troubleshooting

### Extension doesn't appear
- Make sure you loaded the `dist` folder, not the `app` folder
- Check that Developer mode is enabled in `chrome://extensions/`

### Chat widget doesn't open
- Refresh the GitHub page after installing the extension
- Check browser console (F12) for errors
- Make sure you're on a GitHub repository page (not just github.com)

### API errors
- Verify your API key is correct in Settings
- Check that you selected the right provider
- For OpenRouter: Make sure you have credits or are using a free model
- Try Demo mode to verify the extension works without API calls

### "No API key configured" error
- Go to Settings and add your API key
- Or switch to Demo mode if you don't have an API key

## Development

To rebuild after making changes:

```bash
cd app
npm run build
```

Then reload the extension in Chrome:
1. Go to `chrome://extensions/`
2. Click the refresh icon on the GitHub Assistant extension

## API Key Security

- API keys are stored locally in Chrome's sync storage
- Keys are never sent anywhere except the AI provider's official API
- Keys are not included in the extension package
- Each user must configure their own API key
