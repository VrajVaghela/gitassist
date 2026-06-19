import { useState, useEffect } from 'react';
import type { ExtensionSettings } from '../shared/types';
import { Save, Check, AlertCircle, KeyRound, Bot, Globe, Sparkles, Gamepad2 } from 'lucide-react';

export default function OptionsApp() {
  const [settings, setSettings] = useState<ExtensionSettings>({
    apiProvider: 'demo',
    apiKey: '',
    model: '',
    autoOpen: false,
    position: 'bottom-right',
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    chrome.storage.sync.get(['apiProvider', 'apiKey', 'model', 'autoOpen', 'position'], (result: Record<string, any>) => {
      setSettings({
        apiProvider: result.apiProvider || 'demo',
        apiKey: result.apiKey || '',
        model: result.model || '',
        autoOpen: result.autoOpen || false,
        position: result.position || 'bottom-right',
      });
    });
  }, []);

  const handleSave = () => {
    setError('');
    
    if (settings.apiProvider !== 'demo' && !settings.apiKey.trim()) {
      setError('Please enter an API key or switch to demo mode.');
      return;
    }

    chrome.storage.sync.set(settings, () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  const handleChange = (field: keyof ExtensionSettings, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const getModelPlaceholder = () => {
    if (settings.apiProvider === 'openai') return 'gpt-4o-mini';
    if (settings.apiProvider === 'anthropic') return 'claude-3-sonnet-20240229';
    if (settings.apiProvider === 'openrouter') return 'google/gemini-2.0-flash-001';
    if (settings.apiProvider === 'gemini') return 'gemini-3.1-flash-lite';
    return 'demo mode - no model needed';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="bg-gray-900 text-white p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Bot size={20} className="text-blue-400" />
              </div>
              <div>
                <h1 className="font-semibold text-lg">GitHub Assistant Settings</h1>
                <p className="text-sm text-gray-400">Configure your AI provider and preferences</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="text-red-600 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  AI Provider
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['demo', 'gemini', 'openrouter', 'openai', 'anthropic'] as const).map((provider) => (
                    <button
                      key={provider}
                      onClick={() => handleChange('apiProvider', provider)}
                      className={`py-2 px-1 rounded-lg text-xs font-medium border transition-all ${
                        settings.apiProvider === provider
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {provider === 'openai' && <Globe size={12} className="inline mr-1" />}
                      {provider === 'anthropic' && <Bot size={12} className="inline mr-1" />}
                      {provider === 'openrouter' && <Sparkles size={12} className="inline mr-1" />}
                      {provider === 'gemini' && <Sparkles size={12} className="inline mr-1" />}
                      {provider === 'demo' && <Gamepad2 size={12} className="inline mr-1" />}
                      {provider.charAt(0).toUpperCase() + provider.slice(1)}
                    </button>
                  ))}
                </div>
                {settings.apiProvider === 'demo' && (
                  <p className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-lg p-2">
                    Demo mode uses pre-built responses. For real AI insights, select a provider and add your API key.
                  </p>
                )}
                {settings.apiProvider === 'openrouter' && (
                  <p className="mt-2 text-xs text-blue-700 bg-blue-50 rounded-lg p-2">
                    OpenRouter provides access to many models, including free ones like Gemini Flash Lite.
                  </p>
                )}
                {settings.apiProvider === 'gemini' && (
                  <p className="mt-2 text-xs text-blue-700 bg-blue-50 rounded-lg p-2">
                    Gemini uses Google's free tier models directly with a Google AI Studio API key.
                  </p>
                )}
              </div>

              {settings.apiProvider !== 'demo' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <KeyRound size={14} className="inline mr-1" />
                    API Key
                  </label>
                  <input
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => handleChange('apiKey', e.target.value)}
                    placeholder={`Enter your ${settings.apiProvider} API key`}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <p className="mt-1.5 text-xs text-gray-500">
                    Your API key is stored locally in your browser and never sent anywhere except the AI provider's API.
                  </p>
                  {settings.apiProvider === 'openrouter' && (
                    <p className="mt-1.5 text-xs text-blue-700 bg-blue-50 rounded-lg p-2">
                      Get a free API key at <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="underline">openrouter.ai/keys</a>. Free models available!
                    </p>
                  )}
                  {settings.apiProvider === 'gemini' && (
                    <p className="mt-1.5 text-xs text-blue-700 bg-blue-50 rounded-lg p-2">
                      Get a Gemini API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline">Google AI Studio</a>.
                    </p>
                  )}
                </div>
              )}

              {settings.apiProvider !== 'demo' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Model (optional)
                  </label>
                  <input
                    type="text"
                    value={settings.model}
                    onChange={(e) => handleChange('model', e.target.value)}
                    placeholder={getModelPlaceholder()}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <p className="mt-1.5 text-xs text-gray-500">
                    Leave blank to use the default model for your provider.
                  </p>
                </div>
              )}

              <div className="border-t pt-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-medium text-gray-700">Auto-open on repository pages</span>
                  <input
                    type="checkbox"
                    checked={settings.autoOpen}
                    onChange={(e) => handleChange('autoOpen', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>

            <button
              onClick={handleSave}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                saved
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-900 hover:bg-gray-800 text-white'
              }`}
            >
              {saved ? (
                <>
                  <Check size={16} /> Saved!
                </>
              ) : (
                <>
                  <Save size={16} /> Save Settings
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-gray-400">
          GitHub Assistant Extension v1.0.0
        </div>
      </div>
    </div>
  );
}
