import React from 'react';
import { X, Globe, Monitor, Zap, Key, Box } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { LLMProvider } from '../types';

export const SettingsModal: React.FC = () => {
  const { 
    isSettingsOpen, setSettingsOpen, 
    theme, toggleTheme, 
    language, setLanguage, t,
    provider, setProvider,
    apiKeys, setApiKey,
    models, setModel
  } = useSettings();

  if (!isSettingsOpen) return null;

  const providers: { id: LLMProvider; name: string }[] = [
    { id: 'gemini', name: 'Google Gemini' },
    { id: 'deepseek', name: 'DeepSeek' },
    { id: 'openrouter', name: 'OpenRouter' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-gray-700">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Zap size={18} className="text-blue-500" />
            {t('settings')}
          </h2>
          <button 
            onClick={() => setSettingsOpen(false)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* General Settings */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('general')}</h3>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                <Monitor size={16} />
                <span>{t('theme')}</span>
              </div>
              <button 
                onClick={toggleTheme}
                className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {theme === 'dark' ? 'Dark' : 'Light'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                <Globe size={16} />
                <span>{t('language')}</span>
              </div>
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-md text-sm transition-all ${language === 'en' ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('zh')}
                  className={`px-3 py-1 rounded-md text-sm transition-all ${language === 'zh' ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  中文
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-700 pt-2"></div>

          {/* LLM Settings */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('llmProvider')}</h3>
            
            {/* Provider Select */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('provider')}</label>
              <div className="grid grid-cols-3 gap-2">
                {providers.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setProvider(p.id)}
                    className={`px-2 py-2 text-sm rounded-lg border text-center transition-all ${
                      provider === p.id
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-600 dark:text-blue-400 font-medium'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* API Key Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Key size={14} />
                {t('apiKey')}
              </label>
              <input
                type="password"
                value={apiKeys[provider]}
                onChange={(e) => setApiKey(provider, e.target.value)}
                placeholder={t('enterApiKey')}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow text-sm"
              />
              <p className="text-[10px] text-gray-400">
                {provider === 'gemini' && !apiKeys.gemini && process.env.API_KEY ? 'Using default environment key.' : 'Keys are stored in browser memory only.'}
              </p>
            </div>

            {/* Model Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Box size={14} />
                {t('model')}
              </label>
              <input
                type="text"
                value={models[provider]}
                onChange={(e) => setModel(provider, e.target.value)}
                placeholder={t('enterModel')}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow text-sm"
              />
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex justify-end">
          <button
            onClick={() => setSettingsOpen(false)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            {t('save')} & {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};