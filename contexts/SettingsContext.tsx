import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from '../translations';
import { LLMProvider, LLMConfig } from '../types';

type Theme = 'light' | 'dark';

interface SettingsContextType {
  theme: Theme;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
  
  // LLM Settings
  provider: LLMProvider;
  setProvider: (provider: LLMProvider) => void;
  apiKeys: Record<LLMProvider, string>;
  setApiKey: (provider: LLMProvider, key: string) => void;
  models: Record<LLMProvider, string>;
  setModel: (provider: LLMProvider, model: string) => void;
  
  // Computed config for current active provider
  currentLLMConfig: LLMConfig;
  
  // Modal State
  isSettingsOpen: boolean;
  setSettingsOpen: (isOpen: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [language, setLanguage] = useState<Language>('en');
  const [isSettingsOpen, setSettingsOpen] = useState(false);

  // LLM State
  const [provider, setProvider] = useState<LLMProvider>('gemini');
  const [apiKeys, setApiKeys] = useState<Record<LLMProvider, string>>({
    gemini: process.env.API_KEY || '',
    deepseek: '',
    openrouter: ''
  });
  const [models, setModels] = useState<Record<LLMProvider, string>>({
    gemini: 'gemini-3-flash-preview',
    deepseek: 'deepseek-chat',
    openrouter: 'google/gemini-2.0-flash-lite-preview-02-05:free'
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const setApiKey = (p: LLMProvider, key: string) => {
    setApiKeys(prev => ({ ...prev, [p]: key }));
  };

  const setModel = (p: LLMProvider, model: string) => {
    setModels(prev => ({ ...prev, [p]: model }));
  };

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || key;
  };

  const currentLLMConfig: LLMConfig = {
    provider,
    apiKey: apiKeys[provider],
    model: models[provider]
  };

  return (
    <SettingsContext.Provider value={{ 
      theme, toggleTheme, 
      language, setLanguage, t,
      provider, setProvider,
      apiKeys, setApiKey,
      models, setModel,
      currentLLMConfig,
      isSettingsOpen, setSettingsOpen
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};