import { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { ChatWidget } from '../chat/ChatWidget';
import { extractRepoInfo } from './github-scraper';
import type { RepoContext } from '../shared/types';
import { contentStyles } from './content-styles';
import { isExtensionContextInvalidated, sendRuntimeMessage } from '../shared/extension-messaging';

console.log('GitHub Assistant: Script loaded');

type MessageType = { type: 'TOGGLE_ASSISTANT' };

let toggleAssistant: (() => void) | null = null;

function ContentApp() {
  const [repoContext, setRepoContext] = useState<RepoContext | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    toggleAssistant = handleToggle;
    return () => {
      toggleAssistant = null;
    };
  }, [handleToggle]);

  useEffect(() => {
    const updateContext = async () => {
      const context = extractRepoInfo();
      if (!context) {
        setRepoContext(null);
        return;
      }

      setRepoContext(context);

      try {
        const enriched = await sendRuntimeMessage<RepoContext & { error?: string }>({
          type: 'ENRICH_REPO_CONTEXT',
          payload: { repoContext: context },
        });

        if (enriched && !enriched.error) {
          setRepoContext(enriched as RepoContext);
        }
      } catch (err) {
        if (isExtensionContextInvalidated(err)) {
          console.warn('GitHub Assistant: Extension context invalidated. Refresh this GitHub tab to reconnect.');
          return;
        }

        console.warn('GitHub Assistant: Could not enrich repo context', err);
      }
    };

    updateContext();

    let lastPath = window.location.pathname;
    const observer = new MutationObserver(() => {
      if (window.location.pathname !== lastPath) {
        lastPath = window.location.pathname;
        updateContext();
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('popstate', updateContext);

    chrome.storage.sync.get(['autoOpen'], (result) => {
      if (result.autoOpen && extractRepoInfo()) {
        setIsOpen(true);
      }
    });

    return () => {
      observer.disconnect();
      window.removeEventListener('popstate', updateContext);
    };
  }, []);

  return (
    <div className="gh-assistant-root-container">
      <ChatWidget
        repoContext={repoContext}
        isOpen={isOpen}
        onToggle={handleToggle}
      />
    </div>
  );
}

function init() {
  if (document.getElementById('github-assistant-host')) {
    console.log('GitHub Assistant: Already initialized');
    return;
  }

  console.log('GitHub Assistant: Initializing content script');

  const host = document.createElement('div');
  host.id = 'github-assistant-host';
  host.style.position = 'fixed';
  host.style.zIndex = '999999';
  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const styleSheet = document.createElement('style');
  styleSheet.textContent = contentStyles;
  shadow.appendChild(styleSheet);

  const mountPoint = document.createElement('div');
  mountPoint.id = 'github-assistant-root';
  shadow.appendChild(mountPoint);

  const root = ReactDOM.createRoot(mountPoint);
  root.render(<ContentApp />);

  console.log('GitHub Assistant: Content script initialized');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  try {
    init();
  } catch (e) {
    console.error('GitHub Assistant: Init error', e);
  }
}

chrome.runtime?.onMessage?.addListener?.((request: MessageType, _sender, sendResponse) => {
  if (request.type === 'TOGGLE_ASSISTANT') {
    if (toggleAssistant) {
      toggleAssistant();
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, error: 'Assistant not ready yet' });
    }
  }
  return true;
});
