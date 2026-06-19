import { useState, useEffect } from 'react';
import type { ExtensionSettings } from '../shared/types';
import { Settings, KeyRound, Sparkles, Github, ExternalLink } from 'lucide-react';

export default function PopupApp() {
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [repoDetected, setRepoDetected] = useState(false);

  useEffect(() => {
    try {
      chrome.storage.sync.get(['apiProvider', 'apiKey', 'model', 'autoOpen'], (result) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError);
          return;
        }
        setSettings(result as ExtensionSettings);
      });

      // Try to detect GitHub repo from URL
      // In Manifest V3, this might be empty due to privacy restrictions
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError);
          return;
        }
        const activeTab = tabs && tabs.length > 0 ? tabs[0] : null;
        const url = activeTab?.url || '';
        console.log('Active tab URL:', url);

        // Simple check - if URL contains github.com/ and has at least 2 path segments
        const pathMatch = url.match(/github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+/);
        setRepoDetected(!!pathMatch);
      });
    } catch (err) {
      console.error('Initialization error:', err);
    }
  }, []);

  const openSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  const openAssistant = () => {
    chrome.runtime.sendMessage({ type: 'TOGGLE_ASSISTANT' }, (response) => {
      const error = chrome.runtime.lastError;
      if (error) {
        alert('Cannot open assistant. Please refresh the GitHub page and try again.');
        return;
      }

      if (response?.error) {
        alert(response.error);
        return;
      }

      window.close();
    });
  };

  if (!settings) {
    return (
      <div className="w-72 p-4 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  const isConfigured = settings.apiProvider === 'demo' || (!!settings.apiKey && settings.apiKey.trim() !== '');

  return (
    <div className="w-72 bg-white">
      <div className="bg-gray-900 text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Github size={18} className="text-blue-400" />
          <h1 className="font-semibold text-sm">GitHub Assistant</h1>
        </div>
        <p className="text-xs text-gray-400">AI-powered repository insights</p>
      </div>

      <div className="p-4 space-y-3">
        {!isConfigured && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <KeyRound size={16} className="text-amber-600 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-amber-800">API Key Required</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Add your API key in settings or use Gemini, OpenRouter, or Demo mode.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Provider</span>
            <span className="font-medium capitalize">{settings.apiProvider || 'demo'}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Model</span>
            <span className="font-medium truncate ml-2 max-w-[140px]" title={settings.model || 'Default'}>
              {settings.model || 'Default'}
            </span>
          </div>
        </div>

        <div className="border-t pt-3 space-y-2">
          {repoDetected ? (
            <button
              onClick={openAssistant}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
            >
              <Sparkles size={16} />
              Open Assistant
            </button>
          ) : (
            <div className="text-center text-xs text-gray-500 py-2">
              Navigate to a GitHub repository to use the assistant
            </div>
          )}

          <button
            onClick={openSettings}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <Settings size={16} />
            Settings
          </button>
        </div>
      </div>

      <div className="bg-gray-50 px-4 py-2.5 border-t flex items-center justify-between">
        <span className="text-xs text-gray-500">v1.0.0</span>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          GitHub <ExternalLink size={10} />
        </a>
      </div>
    </div>
  );
}
