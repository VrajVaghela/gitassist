# Quick Test Guide

## Step 1: Reload Extension in Chrome

1. Open `chrome://extensions/` in your browser.
2. Find the **GitHub AI Assistant** card.
3. Click the **refresh icon** (circular arrow) to reload the build.
4. Make sure it shows **Errors** as 0.

---

## Step 2: Test on GitHub

1. Navigate to any GitHub repository (e.g., `https://github.com/facebook/react`).
2. Refresh the page (F5).
3. Open the browser developer console (F12) to monitor any output.
4. Click the extension icon in the Chrome toolbar.
5. Click **Open Assistant**.

---

## Step 3: Visual Validation Checklist

Verify the following visual features of the **Mint Gradient Glassmorphism** design:

- **Background**: Translucent, fresh mint/white gradient overlay with backdrop blur:
  `linear-gradient(180deg, #eefcf3 0%, #ffffff 58%, #ffffff 100%)`
- **Header**: Light green/mint transparent header with the title **"Repository Assistant"** and `Owner/Repo` subtitle.
- **Header Icon**: Clean round white-back github icon with a bright cyan active status indicator dot.
- **Rounded Corners**: Generous `28px` corner radius on the main container and `14px` on message bubbles.
- **Message Alignment**:
  - Assistant responses: Aligned left, styled as solid white cards with a thin boundary border.
  - User messages: Aligned right, styled as light transparent cards.
- **Input Field**: Rounded glass card wrapping the input text area and a dark round send button.

---

## Step 4: Test Functionality

1. Type a message: `"What is this repository about?"`
2. Click the send button (circular dark icon with arrow) or press **Enter**.
3. Confirm that:
   - The loading indicator (3 dots pulsing in a wave) appears smoothly.
   - Event propagation blocks are working (i.e., typing `/` in the box does NOT trigger GitHub's search filter).
   - The response arrives and renders formatting (bold, links, lists) correctly.

---

## Step 5: Troubleshooting

### Issue: Old styles or assets are displaying
**Fix:** Perform a hard reload of the tab (`Ctrl + Shift + R`) or reinstall the unpacked directory:
1. Go to `chrome://extensions/` and click **Remove**.
2. Click **Load unpacked** and select `app/dist` again.

### Issue: "No API key configured" error
**Fix:** Open the settings panel via the popup, select your AI provider, enter a valid API key, and hit **Save Settings**. (Or select **Demo** mode to use offline mock answers).

### Issue: "Cannot read properties of undefined (reading 'sendMessage')"
**Fix:** Refresh the target GitHub tab. The extension content script requires a refresh to hook into active tabs after being reloaded.
