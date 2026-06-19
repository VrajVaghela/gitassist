export const contentStyles = `
:host {
  all: initial;
}

.gh-assistant-root-container {
  --ga-bg: #f7fbf8;
  --ga-surface: rgba(255, 255, 255, 0.9);
  --ga-surface-solid: #ffffff;
  --ga-text: #111827;
  --ga-muted: #6b7280;
  --ga-border: rgba(17, 24, 39, 0.1);
  --ga-border-strong: rgba(17, 24, 39, 0.16);
  --ga-green: #42e86d;
  --ga-cyan: #66d9ff;
  --ga-accent: #18a058;
  --ga-shadow: 0 24px 70px rgba(15, 23, 42, 0.18);
  --ga-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color: var(--ga-text);
  font-family: var(--ga-font);
}

.gh-assistant-root-container *,
.gh-assistant-root-container *::before,
.gh-assistant-root-container *::after {
  box-sizing: border-box;
  letter-spacing: 0;
}

@keyframes ga-pop-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes ga-typing {
  0%, 80%, 100% {
    opacity: 0.35;
    transform: translateY(0);
  }
  40% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

.gh-assistant-fab {
  position: fixed;
  top: 22px;
  right: 22px;
  width: 48px;
  height: 48px;
  z-index: 999999;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0f172a;
  background:
    radial-gradient(circle at 35% 25%, var(--ga-cyan) 0 8px, transparent 9px),
    linear-gradient(135deg, #ecfff4 0%, #d7f8e8 48%, #ffffff 100%);
  border: 1px solid rgba(17, 24, 39, 0.1);
  border-radius: 50%;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.2);
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.gh-assistant-fab:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.24);
}

.gh-assistant-chat-container {
  position: fixed;
  top: 28px;
  right: 28px;
  z-index: 999999;
  width: min(394px, calc(100vw - 32px));
  height: min(704px, calc(100vh - 56px));
  max-height: calc(100vh - 56px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--ga-font);
  color: var(--ga-text);
  background:
    radial-gradient(circle at 50% 20%, rgba(66, 232, 109, 0.14), transparent 170px),
    linear-gradient(180deg, #eefcf3 0%, #ffffff 58%, #ffffff 100%);
  border: 1px solid rgba(17, 24, 39, 0.1);
  border-radius: 28px;
  box-shadow: var(--ga-shadow);
  animation: ga-pop-in 180ms ease-out;
}

.gh-assistant-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 76px;
  padding: 18px 18px 12px;
  background: transparent;
}

.gh-assistant-header-info {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.gh-assistant-header-icon {
  position: relative;
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #111827;
  background: rgba(255, 255, 255, 0.74);
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 50%;
}

.gh-assistant-header-icon::after {
  content: "";
  position: absolute;
  top: 7px;
  right: 6px;
  width: 8px;
  height: 8px;
  background: var(--ga-cyan);
  border: 2px solid #eafff0;
  border-radius: 50%;
}

.gh-assistant-header-copy {
  min-width: 0;
}

.gh-assistant-header-title {
  margin: 0 !important;
  overflow: hidden;
  color: var(--ga-text);
  font-family: var(--ga-font);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gh-assistant-header-subtitle {
  margin: 3px 0 0 !important;
  overflow: hidden;
  color: var(--ga-muted);
  font-size: 12px;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gh-assistant-header-close {
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #111827;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 50%;
  cursor: pointer;
  transition: background 150ms ease, transform 150ms ease;
}

.gh-assistant-header-close:hover {
  background: #ffffff;
  transform: translateY(-1px);
}

.gh-assistant-messages {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  padding: 12px 18px 18px;
  scroll-behavior: smooth;
}

.gh-assistant-messages::-webkit-scrollbar {
  width: 6px;
}

.gh-assistant-messages::-webkit-scrollbar-track {
  background: transparent;
}

.gh-assistant-messages::-webkit-scrollbar-thumb {
  background: rgba(17, 24, 39, 0.14);
  border-radius: 999px;
}

.gh-assistant-message {
  display: flex;
  width: 100%;
}

.gh-assistant-message-assistant {
  justify-content: flex-start;
}

.gh-assistant-message-user {
  justify-content: flex-end;
}

.gh-assistant-bubble {
  max-width: 82%;
  padding: 13px 15px 9px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.45;
  overflow-wrap: anywhere;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.gh-assistant-bubble-assistant {
  color: var(--ga-text);
  background: var(--ga-surface-solid);
  border: 1px solid var(--ga-border);
}

.gh-assistant-bubble-user {
  color: var(--ga-text);
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid var(--ga-border-strong);
}

.gh-assistant-message-content p {
  margin: 0;
}

.gh-assistant-message-content p + p {
  margin-top: 8px;
}

.gh-assistant-bubble strong,
.gh-assistant-bubble b {
  color: #0f172a;
  font-weight: 700;
}

.gh-assistant-bubble em {
  color: #374151;
}

.gh-assistant-message-time {
  margin-top: 8px;
  color: var(--ga-muted);
  font-size: 10px;
  line-height: 1;
  opacity: 0.72;
}

.gh-assistant-typing {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 20px;
}

.gh-assistant-typing span {
  width: 7px;
  height: 7px;
  background: #9ca3af;
  border-radius: 50%;
  animation: ga-typing 1.2s infinite ease-in-out;
}

.gh-assistant-typing span:nth-child(2) {
  animation-delay: 0.15s;
}

.gh-assistant-typing span:nth-child(3) {
  animation-delay: 0.3s;
}

.gh-assistant-input-area {
  flex: 0 0 auto;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  margin: 0 18px 18px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid var(--ga-border);
  border-radius: 18px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
}

.gh-assistant-input {
  flex: 1 1 auto;
  min-width: 0;
  max-height: 120px;
  min-height: 40px;
  margin: 0 !important;
  padding: 10px 2px;
  resize: none;
  outline: none;
  color: var(--ga-text);
  background: transparent;
  border: 0;
  font-family: var(--ga-font);
  font-size: 15px;
  line-height: 1.35;
}

.gh-assistant-input::placeholder {
  color: #8a8f98;
}

.gh-assistant-input:disabled {
  cursor: not-allowed;
}

.gh-assistant-send-btn {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #ffffff;
  background: #111827;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  transition: background 150ms ease, opacity 150ms ease, transform 150ms ease;
}

.gh-assistant-send-btn:hover:not(:disabled) {
  background: #0f9f59;
  transform: translateY(-1px);
}

.gh-assistant-send-btn:active:not(:disabled) {
  transform: translateY(0);
}

.gh-assistant-send-btn:disabled {
  cursor: not-allowed;
  opacity: 0.35;
}

.gh-assistant-suggestions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0 2px;
}

.gh-assistant-suggestions-title {
  color: var(--ga-muted);
  font-size: 13px;
  line-height: 1.4;
  text-align: center;
}

.gh-assistant-suggestions-chips {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.gh-assistant-suggestion-chip {
  min-height: 86px;
  padding: 13px;
  color: var(--ga-text);
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid var(--ga-border);
  border-radius: 8px;
  cursor: pointer;
  font-family: var(--ga-font);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.35;
  text-align: left;
  transition: background 150ms ease, border-color 150ms ease, transform 150ms ease;
}

.gh-assistant-suggestion-chip:hover:not(:disabled) {
  background: #ffffff;
  border-color: rgba(24, 160, 88, 0.35);
  transform: translateY(-1px);
}

.gh-assistant-suggestion-chip:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.gh-assistant-spacer {
  height: 8px;
}

.gh-assistant-list {
  margin: 8px 0;
  padding-left: 18px;
}

.gh-assistant-list li {
  margin: 6px 0;
}

.gh-assistant-heading {
  margin: 12px 0 8px !important;
  color: var(--ga-text);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
}

.gh-assistant-subheading {
  margin: 10px 0 6px !important;
  color: #374151;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.25;
}

.flex { display: flex; }
.items-center { align-items: center; }
.items-start { align-items: flex-start; }
.justify-between { justify-content: space-between; }
.gap-1 { gap: 4px; }
.gap-2 { gap: 8px; }
.gap-16 { gap: 16px; }

@media (max-width: 520px) {
  .gh-assistant-fab {
    top: 14px;
    right: 14px;
    width: 46px;
    height: 46px;
  }

  .gh-assistant-chat-container {
    top: 12px;
    right: 12px;
    width: calc(100vw - 24px);
    height: min(680px, calc(100vh - 24px));
    max-height: calc(100vh - 24px);
    border-radius: 24px;
  }

  .gh-assistant-header {
    padding: 16px 16px 10px;
  }

  .gh-assistant-messages {
    padding: 10px 16px 16px;
  }

  .gh-assistant-input-area {
    margin: 0 16px 16px;
  }

  .gh-assistant-suggestions-chips {
    grid-template-columns: 1fr;
  }
}
`;
