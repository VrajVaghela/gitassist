# Testing Guide

## What Was Fixed

The extension was failing because the content script was being built as ES modules, but Chrome content scripts cannot use ES module imports. 

**Solution implemented:**
- Created separate Vite configurations
- `vite.config.ts` - builds popup, options, and background scripts
- `vite.config.content.ts` - builds content script as IIFE (Immediately Invoked Function Expression)
- Updated build script to run both configurations sequentially

## How to Load and Test

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `E:\vraj\Projects\gitassist\app\dist` folder
5. The extension should appear in your extensions list

### 2. Test the Extension

#### Test 1: Extension Icon and Popup
1. Click the extension icon in Chrome toolbar
2. You should see the popup with:
   - GitHub Assistant header
   - Current provider and model settings
   - "Open Assistant" button (if on GitHub)
   - "Settings" button

#### Test 2: Content Script on GitHub
1. Navigate to any GitHub repository (e.g., `https://github.com/facebook/react`)
2. The content script should load without errors
3. Click the extension icon and click "Open Assistant"
4. A chat widget should appear on the GitHub page

#### Test 3: Check for Errors
1. Open Chrome DevTools (F12)
2. Go to the **Console** tab
3. You should see:
   - `GitHub Assistant: Script loaded`
   - `GitHub Assistant: Initializing content script`
   - `GitHub Assistant: Content script initialized`
4. **No errors** about module imports or failed script loading

### 3. Verify the Build Output

The `dist/` folder should contain:
- `content.js` (593KB) - IIFE format, no import statements
- `background.js` (7.2KB) - ES module format
- `popup.js` (4.7KB) - ES module format
- `options.js` (6.3KB) - ES module format
- `popup.html`, `options.html`
- `manifest.json`
- `icons/` folder
- `assets/` folder with shared chunks

## Common Issues

### Issue: "Cannot read properties of undefined"
- **Cause:** Content script not loading properly
- **Fix:** Check console for import errors, rebuild with `npm run build`

### Issue: Chat widget doesn't appear
- **Cause:** Message passing between popup and content script failing
- **Fix:** Check that you're on a GitHub repository page, refresh the page

### Issue: API errors
- **Cause:** No API key configured
- **Fix:** Click Settings and add your API key, or use Demo/OpenRouter mode

## Build Commands

```bash
# Install dependencies
npm install

# Build the extension
npm run build

# Development mode (for popup/options only)
npm run dev
```

## File Structure

```
app/
├── dist/                    # Built extension (load this in Chrome)
├── src/
│   ├── background/         # Service worker
│   ├── content/            # Content script (injected into GitHub)
│   ├── popup/              # Extension popup UI
│   ├── options/            # Settings page
│   └── chat/               # Chat widget component
├── vite.config.ts          # Main build config
├── vite.config.content.ts  # Content script build config
└── manifest.json           # Extension manifest
```

## Success Criteria

✅ Extension loads without errors in Chrome  
✅ Popup opens and shows current settings  
✅ Content script loads on GitHub pages  
✅ No console errors about module imports  
✅ Chat widget appears when "Open Assistant" is clicked  
✅ Messages can be sent (with API key configured)  

## Next Steps

If everything works:
1. Configure your API key in Settings
2. Test the chat functionality on a GitHub repository
3. Try different AI providers (OpenAI, Anthropic, OpenRouter)
4. Test the auto-open feature in Settings
